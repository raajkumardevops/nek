-- ============================================================================
-- NEK – Never Ending Keepsake
-- Phase 12.3.2: Link Orders to Enquiries + Atomic Order Creation RPC
-- ============================================================================

-- 1. Schema updates on `public.orders`
--    - Link `enquiry_id` uniquely to `public.enquiries(id)` (ON DELETE RESTRICT)
--      Note: UNIQUE constraint automatically creates its backing index.
--    - Allow nullable `email` (optional on Studio enquiries)
--    - Allow nullable `payment_method` (do not invent a payment method)
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS enquiry_id UUID UNIQUE REFERENCES public.enquiries(id) ON DELETE RESTRICT;

ALTER TABLE public.orders
  ALTER COLUMN email DROP NOT NULL;

ALTER TABLE public.orders
  ALTER COLUMN payment_method DROP NOT NULL;

-- 2. Atomic RPC: create_order_from_enquiry
CREATE OR REPLACE FUNCTION public.create_order_from_enquiry(
  p_enquiry_id UUID,
  p_confirmed_total NUMERIC DEFAULT NULL,
  p_notes TEXT DEFAULT NULL
)
RETURNS TABLE (order_id UUID, order_number TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_enquiry public.enquiries%ROWTYPE;
  v_existing_order_id UUID;
  v_order_id UUID;
  v_order_number TEXT;
  v_total NUMERIC(10, 2);
  v_items_sum NUMERIC(10, 2) := 0;
  v_design_json JSONB;
  v_raw_design JSONB;
  v_layers JSONB;
  v_layer JSONB;
  v_layer_price_text TEXT;
  v_layer_price NUMERIC(10, 2);
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin privileges required.';
  END IF;

  SELECT * INTO v_enquiry
  FROM public.enquiries
  WHERE id = p_enquiry_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Enquiry not found.';
  END IF;

  IF v_enquiry.enquiry_type IS DISTINCT FROM 'custom_gift_request' THEN
    RAISE EXCEPTION 'Only custom bouquet enquiries (custom_gift_request) can be converted via this action.';
  END IF;

  SELECT id INTO v_existing_order_id
  FROM public.orders
  WHERE enquiry_id = p_enquiry_id;

  IF v_existing_order_id IS NOT NULL THEN
    RAISE EXCEPTION 'An order has already been created for this enquiry.';
  END IF;

  v_total := COALESCE(
    p_confirmed_total,
    NULLIF(v_enquiry.customisation_details ->> 'estimated_total_inr', '')::NUMERIC
  );

  IF v_total IS NULL THEN
    RAISE EXCEPTION 'Confirmed order total is required.';
  END IF;

  IF v_total < 0 THEN
    RAISE EXCEPTION 'Order total cannot be negative.';
  END IF;

  v_order_number :=
    'NEK-ORD-' ||
    pg_catalog.to_char(pg_catalog.now(), 'YYYYMMDD') ||
    '-' ||
    pg_catalog.upper(pg_catalog.substr(pg_catalog.gen_random_uuid()::TEXT, 1, 6));

  INSERT INTO public.orders (
    order_number,
    enquiry_id,
    user_id,
    customer_name,
    email,
    contact_number,
    payment_method,
    order_status,
    payment_status,
    subtotal,
    total_amount,
    notes
  )
  VALUES (
    v_order_number,
    v_enquiry.id,
    v_enquiry.user_id,
    v_enquiry.customer_name,
    v_enquiry.email,
    v_enquiry.contact_number,
    NULL,
    'confirmed',
    'pending',
    v_total,
    v_total,
    p_notes
  )
  RETURNING id INTO v_order_id;

  -- Parse `design_json` strictly (raise exception on invalid JSON string)
  v_raw_design := v_enquiry.customisation_details -> 'design_json';
  IF v_raw_design IS NOT NULL AND pg_catalog.jsonb_typeof(v_raw_design) = 'object' THEN
    v_design_json := v_raw_design;
  ELSIF v_raw_design IS NOT NULL AND pg_catalog.jsonb_typeof(v_raw_design) = 'string' THEN
    BEGIN
      v_design_json := (v_enquiry.customisation_details ->> 'design_json')::JSONB;
    EXCEPTION WHEN OTHERS THEN
      RAISE EXCEPTION 'Invalid design_json format in enquiry.';
    END;
  ELSE
    v_design_json := NULL;
  END IF;

  v_layers := v_design_json -> 'layers';

  IF v_layers IS NOT NULL AND pg_catalog.jsonb_typeof(v_layers) <> 'array' THEN
    RAISE EXCEPTION 'Invalid design_json.layers format: expected a JSON array.';
  END IF;

  IF v_layers IS NOT NULL
     AND pg_catalog.jsonb_array_length(v_layers) > 0 THEN
    FOR v_layer IN SELECT * FROM pg_catalog.jsonb_array_elements(v_layers)
    LOOP
      v_layer_price_text := NULLIF(pg_catalog.btrim(COALESCE(v_layer ->> 'price', '')), '');
      IF v_layer_price_text IS NULL THEN
        v_layer_price := 0;
      ELSE
        IF v_layer_price_text !~ '^[0-9]+(\.[0-9]+)?$' THEN
          RAISE EXCEPTION 'Invalid layer price in design_json: %', v_layer_price_text;
        END IF;
        v_layer_price := v_layer_price_text::NUMERIC(10, 2);
      END IF;

      -- Match Studio pricing rules: only charge for priced Studio categories
      IF (v_layer ->> 'category') IN ('Flowers', 'Wrappers', 'Ribbons', 'Accessories') THEN
        v_items_sum := v_items_sum + v_layer_price;
      ELSE
        v_layer_price := 0;
      END IF;

      INSERT INTO public.order_items (
        order_id,
        product_name,
        product_slug,
        unit_price,
        quantity,
        customisation_snapshot
      )
      VALUES (
        v_order_id,
        COALESCE(v_layer ->> 'name', 'Custom Component'),
        COALESCE(v_layer ->> 'assetId', 'custom-component'),
        v_layer_price,
        1,
        COALESCE(v_enquiry.customisation_details, '{}'::jsonb) ||
        pg_catalog.jsonb_build_object('layer', v_layer)
      );
    END LOOP;

    -- Reconcile any difference between component sum and confirmed total
    IF v_total > v_items_sum THEN
      INSERT INTO public.order_items (
        order_id,
        product_name,
        product_slug,
        unit_price,
        quantity,
        customisation_snapshot
      )
      VALUES (
        v_order_id,
        'Additional Customisation / Adjustment',
        'price-adjustment',
        v_total - v_items_sum,
        1,
        pg_catalog.jsonb_build_object(
          'adjustment_reason', 'Confirmed total exceeds component sum',
          'original_subtotal_inr', v_items_sum,
          'confirmed_total_inr', v_total,
          'adjustment_amount_inr', v_total - v_items_sum
        )
      );
    ELSIF v_total < v_items_sum THEN
      -- order_items.unit_price has CHECK (unit_price >= 0), so record positive discount in snapshot
      INSERT INTO public.order_items (
        order_id,
        product_name,
        product_slug,
        unit_price,
        quantity,
        customisation_snapshot
      )
      VALUES (
        v_order_id,
        'Confirmed Order Discount',
        'price-discount',
        0,
        1,
        pg_catalog.jsonb_build_object(
          'adjustment_reason', 'Confirmed total is lower than component sum',
          'original_subtotal_inr', v_items_sum,
          'confirmed_total_inr', v_total,
          'discount_amount_inr', v_items_sum - v_total
        )
      );

      UPDATE public.orders
      SET
        subtotal = v_items_sum,
        notes = pg_catalog.btrim(
          COALESCE(notes || ' | ', '') ||
          'Discount applied: INR ' || (v_items_sum - v_total)::TEXT
        )
      WHERE id = v_order_id;
    END IF;
  ELSE
    INSERT INTO public.order_items (
      order_id,
      product_name,
      product_slug,
      unit_price,
      quantity,
      customisation_snapshot
    )
    VALUES (
      v_order_id,
      COALESCE(v_enquiry.subject, 'Custom Bouquet Order'),
      COALESCE(v_enquiry.customisation_details ->> 'design_ref', 'custom-bouquet'),
      v_total,
      1,
      COALESCE(v_enquiry.customisation_details, '{}'::jsonb)
    );
  END IF;

  UPDATE public.enquiries
  SET status = 'responded'
  WHERE id = p_enquiry_id;

  RETURN QUERY SELECT v_order_id, v_order_number;
END;
$$;

REVOKE ALL ON FUNCTION public.create_order_from_enquiry(UUID, NUMERIC, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_order_from_enquiry(UUID, NUMERIC, TEXT) TO authenticated;
