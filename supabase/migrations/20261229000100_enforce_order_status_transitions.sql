-- ============================================================================
-- NEK – Never Ending Keepsake
-- Phase 12.5.1: Enforce Order Status & Cancellation Transitions in RPC
-- ============================================================================

CREATE OR REPLACE FUNCTION public.update_order_status_with_history(
  p_order_id UUID,
  p_order_status TEXT,
  p_note TEXT DEFAULT NULL
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_updated public.orders%ROWTYPE;
  v_clean_note TEXT;
  v_is_valid BOOLEAN := FALSE;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Unauthorized: admin privileges required.';
  END IF;

  IF p_order_status IS NULL OR p_order_status NOT IN (
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
  ) THEN
    RAISE EXCEPTION 'Invalid order status: %', COALESCE(p_order_status, 'NULL');
  END IF;

  SELECT * INTO v_order
  FROM public.orders
  WHERE id = p_order_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found.';
  END IF;

  v_clean_note := NULLIF(pg_catalog.btrim(COALESCE(p_note, '')), '');

  IF p_order_status = 'cancelled' AND v_clean_note IS NULL THEN
    RAISE EXCEPTION 'Cancellation reason is required.';
  END IF;

  IF v_order.order_status = 'cancelled' THEN
    RAISE EXCEPTION 'Invalid order status transition: cancelled -> %.',
      p_order_status;
  END IF;

  IF v_order.order_status IS NOT DISTINCT FROM p_order_status THEN
    RETURN v_order;
  END IF;

  v_is_valid := CASE v_order.order_status
    WHEN 'pending' THEN p_order_status IN ('confirmed', 'cancelled')
    WHEN 'confirmed' THEN p_order_status IN ('processing', 'cancelled')
    WHEN 'processing' THEN p_order_status IN ('shipped', 'cancelled')
    WHEN 'shipped' THEN p_order_status = 'delivered'
    WHEN 'delivered' THEN FALSE
    ELSE FALSE
  END;

  IF NOT v_is_valid THEN
    RAISE EXCEPTION 'Invalid order status transition: % -> %.',
      v_order.order_status,
      p_order_status;
  END IF;

  UPDATE public.orders
  SET order_status = p_order_status
  WHERE id = p_order_id
  RETURNING * INTO v_updated;

  INSERT INTO public.order_status_history (
    order_id,
    event_type,
    previous_value,
    new_value,
    note,
    changed_by
  )
  VALUES (
    p_order_id,
    'order_status',
    v_order.order_status,
    p_order_status,
    v_clean_note,
    auth.uid()
  );

  RETURN v_updated;
END;
$$;

REVOKE ALL ON FUNCTION public.update_order_status_with_history(UUID, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.update_order_status_with_history(UUID, TEXT, TEXT) TO authenticated;
