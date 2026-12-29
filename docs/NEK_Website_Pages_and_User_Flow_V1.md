# NEK – Website Pages & User Flow V1

A simple plan for what customers can do on the NEK website and what the admin can manage.

## 1. Agreed website rules

- Customers can browse and send enquiries without logging in.
- Admin login is required.
- Product prices are displayed on the website.
- Customers receive an enquiry reference ID. No tracking page is included in V1.
- Admin discusses the enquiry with the customer and confirms the order.
- No online payment in V1; payment is arranged manually.
- Save the enquiry in Supabase before opening WhatsApp.
- WhatsApp opens with a prepared message. The customer must press Send.

## 2. Customer website pages

### 1. Home
- Header: NEK logo, Home, Shop, Custom Creations, Our Story, Contact, WhatsApp.
- Hero: “Flowers That Stay. Memories That Last.”
- Subtitle: “Handcrafted creations made to turn your special moments into timeless keepsakes.”
- Buttons: “Explore Collection” and “Customise Your Gift”.
- Featured collections: Bouquets, Flower Arrangements, Keychains & Charms, Personalised Gifts.
- Best sellers: product image, name, price and “View Details”.
- Brand introduction: “More Than a Gift, A Lasting Memory.”
- Custom creations promotion: “Your Imagination, Our Creation.”
- Why NEK: Handmade with Care, Personalised Designs, Thoughtful Gifting.
- Gifting occasions: Birthdays, Anniversaries, Friendship and Celebrations.
- Instagram gallery and footer with contact and social links.

### 2. Collections / Shop
- Heading: “Explore Our Creations”.
- Categories: All, Bouquets, Arrangements, Keychains, Personalised Gifts.
- Filters and sorting: category, price, availability and newest.
- Product cards: image, name, price, availability and “View Details”.
- Custom order invitation for customers who cannot find what they want.

### 3. Product Details
- Product image gallery.
- Product name, displayed price, description and availability.
- Available options: colours, sizes, wrapping and accessories.
- Personalised message and optional reference image.
- Quantity selector.
- Preparation time and care information, where applicable.
- Related products.
- Main button: “Enquire About This Product”.

### 4. Custom Creations
- Heading: “Made Just for You.”
- Short introduction inviting customers to share their ideas.
- Gallery of custom creation examples.
- Process: Choose an idea → Share a reference → Discuss details → Confirm.
- Form fields: product type, preferred colours, size, quantity, optional budget, required date and notes.
- Reference image upload.
- Button: “Submit Custom Request”.

### 5. Our Story
- Heading: “Every Creation Holds a Story.”
- How NEK started.
- What the brand believes in.
- Handmade process and behind-the-scenes images.
- Brand values: creativity, care, personalisation and meaningful gifting.
- Button: “Explore Collections”.

### 6. Contact
- Heading: “We’d Love to Hear From You.”
- WhatsApp, email and Instagram details.
- Contact form: name, phone, email, subject and message.
- Business hours and location, if provided.
- Button: “Chat With Us”.

### 7. Enquiry Confirmation
- Message: “Your Enquiry Has Been Received!”
- Unique enquiry reference ID.
- Short enquiry summary.
- Button: “Continue on WhatsApp”.
- Links to Home and Collections.

## 3. Admin pages

### 1. Admin Login
- Email and password.
- Forgot-password option.
- Access only for authorised admins.

### 2. Dashboard
- Summary: total enquiries, new enquiries, pending confirmations, confirmed orders and completed orders.
- Recent enquiries and orders.
- Quick links: Add Product and View Enquiries.

### 3. Enquiry Management
- Enquiry list with reference ID, customer name, date and status.
- Search by reference ID or customer.
- View customer contact details, product, quantity and customisation.
- View uploaded reference images.
- Contact customer through WhatsApp.
- Update enquiry status.

### 4. Quotation Management
- View the customer’s original request.
- Enter final quoted price and estimated preparation time.
- Add notes.
- Mark quotation as draft or sent.
- Record whether the customer accepted or rejected it.
- Discuss the quotation through WhatsApp.

### 5. Order Management
- List of confirmed orders.
- Order details: customer, products, quantity and agreed price.
- Update status: Confirmed, Preparing, Completed or Cancelled.
- Add admin-only notes.
- View order status history.

### 6. Product Management
- Add, edit, hide, publish or delete products.
- Product name, description, price and category.
- Upload product images.
- Set available customisation options.
- Update availability.

### 7. Category Management
- Add and edit categories.
- Add category images.
- Show or hide categories.

### 8. Website Content Management
- Update homepage banner and text.
- Choose featured products.
- Manage collection content and gallery images.
- Update WhatsApp, email, Instagram and footer details.

## 4. Customer flow: browse and enquire

1. Customer opens the Home page.
2. Customer explores collections.
3. Customer opens a product.
4. Customer checks the price and details.
5. Customer selects available customisation options.
6. Customer fills in the enquiry form and adds an optional reference image.
7. Customer reviews the details and submits.
8. Website saves the enquiry in Supabase and creates a reference ID.
9. Confirmation page displays the reference ID.
10. Website opens WhatsApp with a prepared enquiry message.
11. Customer presses Send to contact NEK.
12. Admin reviews the saved enquiry and contacts the customer if needed.

## 5. Custom creation flow

1. Customer opens Custom Creations.
2. Customer describes the idea and selects product type.
3. Customer chooses colours, size and quantity.
4. Customer uploads a reference image if available.
5. Customer adds an optional budget, required date and notes.
6. Customer submits the request.
7. Website saves the request and generates a reference ID.
8. Customer continues the conversation through WhatsApp.
9. Admin reviews the request and prepares a quotation.
10. Admin discusses the quotation with the customer.
11. If the customer agrees, admin creates a confirmed order.

## 6. Admin flow: enquiry to confirmed order

1. Admin logs in.
2. Admin opens Enquiry Management.
3. Admin reviews customer details, request and images.
4. Admin contacts the customer through WhatsApp.
5. Admin prepares and shares the quotation.
6. Admin records the customer's response.
7. If accepted, admin converts the enquiry into an order.
8. Admin updates the order status while preparing and completing it.

Suggested enquiry statuses: New, Reviewing, Quotation Sent, Accepted, Rejected.

Suggested order statuses: Confirmed, Preparing, Completed, Cancelled.

## 7. Simple system flow

Customer website → Enquiry form → Supabase saves enquiry and reference image → Reference ID shown → WhatsApp opens → Customer presses Send → Admin reviews enquiry → Admin shares quotation → Customer agrees → Admin confirms order.

## 8. Important notes

- Save every enquiry before opening WhatsApp. The enquiry remains in the dashboard even if the customer does not send the WhatsApp message.
- WhatsApp does not automatically send the message; the customer must press Send.
- A reference image is stored with the enquiry so the admin can view it in the dashboard. The customer may need to attach it separately in WhatsApp if they want to share it there.
- Keep customer details and uploaded reference images private. Only authorised admins should access enquiries.
- Final prices for custom requests are confirmed by the admin.

**Version 1 scope:** A simple product showcase and enquiry website with an admin dashboard. No customer accounts, enquiry tracking portal or online payment.
