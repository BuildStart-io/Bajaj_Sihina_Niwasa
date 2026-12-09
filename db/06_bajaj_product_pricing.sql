-- ============================================================================
-- 06_bajaj_product_pricing.sql
-- Adds structured pricing & leasing table support to products and migrates
-- FAQ pricing/leasing details into bajaj.products.
-- ============================================================================

BEGIN;

ALTER TABLE bajaj.products
  ADD COLUMN IF NOT EXISTS original_price numeric(10,2),
  ADD COLUMN IF NOT EXISTS pricing_details jsonb DEFAULT '{}'::jsonb NOT NULL;

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS original_price numeric(10,2),
  ADD COLUMN IF NOT EXISTS pricing_details jsonb DEFAULT '{}'::jsonb NOT NULL;

-- 1. Bajaj RE 4S Carburettor
UPDATE bajaj.products
SET
  price = 1889000.00,
  original_price = NULL,
  description = 'Bajaj RE 4S Carburettor Three-Wheeler. Available for Cash purchase (LKR 1,889,000/-) or Leasing (3, 4, or 5 years).',
  variations = '[]'::jsonb,
  pricing_details = '{
    "cash_reg_transport_fee": 20960,
    "leasing_reg_fee": 12660,
    "leasing_transport_fee": 12300,
    "min_downpayment": 500000,
    "tier_b_min_downpayment": 1134000,
    "personal_loan_threshold": 550000,
    "tier_a_note": "සාමාන්‍ය ක්‍රමයට ලීසිං පහසුකම් ලබාගැනීමට නම් වාහන වටිනාකමින් 60%ක මූලික ගෙවීමක් කල යුතුය. එහිදී වාරිකය විශාල වශයෙන් අඩුවෙයි. අඩු වාරිකයක් ලබා ගැනීමට නම් සාපේක්ෂව ඉහළ මූලික ගෙවීමක් කල යුතුය.",
    "tier_b_note": "Lower Rental, 1 Guarantor, No Applicant Income Proof",
    "personal_loan_note": "මීට අමතරව රු. 550,000/- ට වැඩියෙන් මූලික ගෙවීම කරන අවස්ථාවේදී ඔබට පුද්ගලික ණය පහසුකම් යටතේ ලීසිං පහසුකම් අනුමත කරගැනීමට හැකිය. එම විස්තර සඳහා 0706 333 456 / 0760123432 අමතන්න.",
    "downpayment_deduction_note": "~Rs. 100,000/- of the down payment goes toward documents fee, insurance, registration charges & dealer commission (so e.g. paying 500,000/- reduces vehicle value by 400,000/-).",
    "leasing_tiers": [
      {"tier_type": "below_60", "downpayment": 500000,  "deducted_from_price": 400000, "loan_amount": 1489000, "year_3": 64850, "year_4": 55350, "year_5": 50000},
      {"tier_type": "below_60", "downpayment": 600000,  "deducted_from_price": 500000, "loan_amount": 1389000, "year_3": 60500, "year_4": 51650, "year_5": 46650},
      {"tier_type": "below_60", "downpayment": 700000,  "deducted_from_price": 600000, "loan_amount": 1289000, "year_3": 56150, "year_4": 47900, "year_5": 43300},
      {"tier_type": "below_60", "downpayment": 800000,  "deducted_from_price": 700000, "loan_amount": 1189000, "year_3": 51800, "year_4": 44200, "year_5": 39950},
      {"tier_type": "below_60", "downpayment": 900000,  "deducted_from_price": 800000, "loan_amount": 1089000, "year_3": 47450, "year_4": 40500, "year_5": 36600},
      {"tier_type": "below_60", "downpayment": 1000000, "deducted_from_price": 900000, "loan_amount": 989000,  "year_3": 43100, "year_4": 36750, "year_5": 33200},
      {"tier_type": "above_60", "downpayment": 1134000, "deducted_from_price": null,   "loan_amount": 820000,  "year_3": 30300, "year_4": 24700, "year_5": 21500},
      {"tier_type": "above_60", "downpayment": 1200000, "deducted_from_price": null,   "loan_amount": 754000,  "year_3": 27850, "year_4": 22750, "year_5": 19750},
      {"tier_type": "above_60", "downpayment": 1300000, "deducted_from_price": null,   "loan_amount": 654000,  "year_3": 24150, "year_4": 19750, "year_5": 17150},
      {"tier_type": "above_60", "downpayment": 1400000, "deducted_from_price": null,   "loan_amount": 554000,  "year_3": 20450, "year_4": 16700, "year_5": 14500},
      {"tier_type": "above_60", "downpayment": 1500000, "deducted_from_price": null,   "loan_amount": 454000,  "year_3": 16750, "year_4": 13700, "year_5": 11900}
    ]
  }'::jsonb
WHERE id = '122b8f7b-75dd-4bb1-a9c8-d4e6df9f1e9b';

-- 2. Bajaj RE 4S EFI
UPDATE bajaj.products
SET
  price = 2075000.00,
  original_price = NULL,
  description = 'Bajaj RE 4S EFI Three-Wheeler. Available for Cash purchase (LKR 2,075,000/-) or Leasing (3, 4, or 5 years).',
  variations = '[]'::jsonb,
  pricing_details = '{
    "cash_reg_transport_fee": 20960,
    "leasing_reg_fee": 12660,
    "leasing_transport_fee": 12300,
    "min_downpayment": 500000,
    "tier_b_min_downpayment": 1250000,
    "personal_loan_threshold": 550000,
    "tier_a_note": "සාමාන්‍ය ක්‍රමයට ලීසිං පහසුකම් ලබාගැනීමට නම් වාහන වටිනාකමින් 60%ක මූලික ගෙවීමක් කල යුතුය. එහිදී වාරිකය විශාල වශයෙන් අඩුවෙයි. අඩු වාරිකයක් ලබා ගැනීමට නම් සාපේක්ෂව ඉහළ මූලික ගෙවීමක් කල යුතුය.",
    "tier_b_note": "Lower Rental, 1 Guarantor, No Applicant Income Proof",
    "personal_loan_note": "මීට අමතරව රු. 550,000/- ට වැඩියෙන් මූලික ගෙවීම කරන අවස්ථාවේදී ඔබට පුද්ගලික ණය පහසුකම් යටතේ ලීසිං පහසුකම් අනුමත කරගැනීමට හැකිය. එම විස්තර සඳහා 0706 333 456 / 0760123432 අමතන්න.",
    "downpayment_deduction_note": "~Rs. 100,000/- of the down payment goes toward documents fee, insurance, registration charges & dealer commission (so e.g. paying 500,000/- reduces vehicle value by 400,000/-).",
    "leasing_tiers": [
      {"tier_type": "below_60", "downpayment": 500000,  "deducted_from_price": 400000,  "loan_amount": 1675000, "year_3": 72950, "year_4": 62250, "year_5": 56250},
      {"tier_type": "below_60", "downpayment": 600000,  "deducted_from_price": 500000,  "loan_amount": 1575000, "year_3": 68600, "year_4": 58550, "year_5": 52900},
      {"tier_type": "below_60", "downpayment": 700000,  "deducted_from_price": 600000,  "loan_amount": 1475000, "year_3": 64250, "year_4": 54850, "year_5": 49550},
      {"tier_type": "below_60", "downpayment": 800000,  "deducted_from_price": 700000,  "loan_amount": 1375000, "year_3": 59900, "year_4": 51100, "year_5": 46200},
      {"tier_type": "below_60", "downpayment": 900000,  "deducted_from_price": 800000,  "loan_amount": 1275000, "year_3": 55550, "year_4": 47400, "year_5": 42850},
      {"tier_type": "below_60", "downpayment": 1000000, "deducted_from_price": 900000,  "loan_amount": 1175000, "year_3": 51200, "year_4": 43700, "year_5": 39450},
      {"tier_type": "below_60", "downpayment": 1100000, "deducted_from_price": 1000000, "loan_amount": 1075000, "year_3": 46800, "year_4": 39950, "year_5": 36100},
      {"tier_type": "above_60", "downpayment": 1250000, "deducted_from_price": null,    "loan_amount": 890000,  "year_3": 33000, "year_4": 26990, "year_5": 23475},
      {"tier_type": "above_60", "downpayment": 1300000, "deducted_from_price": null,    "loan_amount": 840000,  "year_3": 31000, "year_4": 25350, "year_5": 22000},
      {"tier_type": "above_60", "downpayment": 1400000, "deducted_from_price": null,    "loan_amount": 740000,  "year_3": 27300, "year_4": 22300, "year_5": 19400},
      {"tier_type": "above_60", "downpayment": 1500000, "deducted_from_price": null,    "loan_amount": 640000,  "year_3": 23600, "year_4": 19300, "year_5": 16800},
      {"tier_type": "above_60", "downpayment": 1600000, "deducted_from_price": null,    "loan_amount": 540000,  "year_3": 19950, "year_4": 16300, "year_5": 14150}
    ]
  }'::jsonb
WHERE id = 'd6a2e7a9-4293-4812-95d1-028276c91d38';

-- 3. Bajaj WeGo Electric Three-Wheeler
UPDATE bajaj.products
SET
  price = 2149000.00,
  original_price = 2349000.00,
  description = 'Bajaj WeGO Electric Three-Wheeler. Original price LKR 2,349,000/-, discounted Cash price LKR 2,149,000/- or Leasing (3, 4, or 5 years). Note for 60%+ Downpayment: Only 1 guarantor is required and no income proof is needed from the applicant. Contact: 0706 333 456 / 0769 430 875.',
  variations = '[]'::jsonb,
  pricing_details = '{
    "cash_reg_transport_fee": 20960,
    "leasing_reg_fee": 12660,
    "leasing_transport_fee": 12300,
    "min_downpayment": 825000,
    "tier_b_min_downpayment": 1375000,
    "personal_loan_threshold": 550000,
    "tier_a_note": "සාමාන්‍ය ක්‍රමයට ලීසිං පහසුකම් ලබාගැනීමට නම් වාහන වටිනාකමින් 60%ක මූලික ගෙවීමක් කල යුතුය. එහිදී වාරිකය විශාල වශයෙන් අඩුවෙයි. අඩු වාරිකයක් ලබා ගැනීමට නම් සාපේක්ෂව ඉහළ මූලික ගෙවීමක් කල යුතුය.",
    "tier_b_note": "Lower Rental, 1 Guarantor, No Applicant Income Proof",
    "personal_loan_note": "මීට අමතරව රු. 550,000/- ට වැඩියෙන් මූලික ගෙවීම කරන අවස්ථාවේදී ඔබට පුද්ගලික ණය පහසුකම් යටතේ ලීසිං පහසුකම් අනුමත කරගැනීමට හැකිය. එම විස්තර සඳහා 0706 333 456 / 0769430875 අමතන්න.",
    "downpayment_deduction_note": "~Rs. 100,000/- of the down payment goes toward documents fee, insurance, registration charges & dealer commission.",
    "leasing_tiers": [
      {"tier_type": "below_60", "downpayment": 825000,  "deducted_from_price": 725000,  "loan_amount": 1624000, "year_3": 70750, "year_4": 64500, "year_5": 54500},
      {"tier_type": "below_60", "downpayment": 900000,  "deducted_from_price": 800000,  "loan_amount": 1549000, "year_3": 67450, "year_4": 57600, "year_5": 52050},
      {"tier_type": "below_60", "downpayment": 1000000, "deducted_from_price": 900000,  "loan_amount": 1449000, "year_3": 63100, "year_4": 53850, "year_5": 48700},
      {"tier_type": "below_60", "downpayment": 1100000, "deducted_from_price": 1000000, "loan_amount": 1349000, "year_3": 58750, "year_4": 50150, "year_5": 45300},
      {"tier_type": "below_60", "downpayment": 1200000, "deducted_from_price": 1100000, "loan_amount": 1249000, "year_3": 54400, "year_4": 46450, "year_5": 41950},
      {"tier_type": "below_60", "downpayment": 1300000, "deducted_from_price": 1200000, "loan_amount": 1149000, "year_3": 50050, "year_4": 42700, "year_5": 38600},
      {"tier_type": "above_60", "downpayment": 1375000, "deducted_from_price": null,    "loan_amount": 1004000, "year_3": 37300, "year_4": 30500, "year_5": 26500},
      {"tier_type": "above_60", "downpayment": 1500000, "deducted_from_price": null,    "loan_amount": 879000,  "year_3": 32450, "year_4": 26500, "year_5": 23050},
      {"tier_type": "above_60", "downpayment": 1600000, "deducted_from_price": null,    "loan_amount": 779000,  "year_3": 28750, "year_4": 23500, "year_5": 20400},
      {"tier_type": "above_60", "downpayment": 1700000, "deducted_from_price": null,    "loan_amount": 679000,  "year_3": 25050, "year_4": 20500, "year_5": 17800},
      {"tier_type": "above_60", "downpayment": 1800000, "deducted_from_price": null,    "loan_amount": 579000,  "year_3": 21350, "year_4": 17450, "year_5": 15200}
    ]
  }'::jsonb
WHERE id = 'a322f919-27a4-4034-a7fd-a9ccab8bd26a';

-- Deactivate pure pricing & leasing-table FAQs that have been migrated to Products
UPDATE bajaj.faqs
SET is_active = false
WHERE id IN (
  'ee4c70ea-e616-454e-bc1e-5704b4ec01f7', -- Vehicle prices & Cash totals
  'f455518f-f120-4176-846b-de66c168cced', -- Carburettor lease table
  'c6542594-5160-4f47-ac84-ae7a9706a629', -- EFI lease table
  '4c74b9fa-a234-4d69-8ed3-39ae6193bc3a'  -- WeGO Electric lease table
);

-- Keep general leasing policy FAQ without duplicating pricing numbers
UPDATE bajaj.faqs
SET answer = 'ලීසිං පහසුකම් ලබාගැනීමේ පොදු නීති සහ පිට දිස්ත්‍රික්ක ලීසිං:

🔹 මූලික ගෙවීම් සහ ලීසිං ගාස්තු:
සියලුම වාහන වල නිවැරදි මිල ගණන්, ලියාපදිංචි/ප්‍රවාහන ගාස්තු, අවම මූලික ගෙවීම් සහ මාසික වාරික Product Catalog හි එක් එක් වාහනයේ Pricing & Leasing Table වලින් බලන්න.

🔹 60% සාමාන්‍ය ලීසිං ක්‍රමය (අඩු වාරික):
සාමාන්‍ය ක්‍රමයට ලීසිං පහසුකම් ලබාගැනීමට නම් වාහන වටිනාකමින් 60%ක මූලික ගෙවීමක් කල යුතුය. එහිදී වාරිකය විශාල වශයෙන් අඩුවෙයි.

🔹 ලක්ෂ 5.50 (550,000/-) ට වැඩියෙන් ගෙවීමේදී:
රු. 550,000/- ට වැඩියෙන් ගෙවීම කරන අවස්ථාවේදී ඔබට පුද්ගලික ණය පහසුකම් යටතේ ලීසිං පහසුකම් අනුමත කරගැනීමට හැකිය. එම විස්තර සඳහා 0706 333 456 / 0760123432 අමතන්න.

🔹 ගාල්ල දිස්ත්‍රික්කය හැර අනෙකුත් දිස්ත්‍රික්ක වලින් (උදා: මාතර, නුවර, කොළඹ) ලීසිං ගැනීමේදී:
"ඔබ ගෙවීමට අපේක්ෂා කරන මූලික ගෙවීම අනුව ලීසිං පහසුකම සඳහා ගතවන කාලය තීරණය වෙයි. වැඩි විස්තර සඳහා අමතන්න: 0706 333 456 / 0760123432. ලීසිං පහසුකම අනුමත වූ පසුව ඔබට පහසු ලගම ස්ථානයක් තුලින් වාහනය ලබා දීමට කටයුතු කරමු."

⚠️ CRITICAL RULE: NEVER tell the customer the interest rate percentage (32% or 19.5%).'
WHERE id = 'fb94f1e2-c529-4939-b3cb-c7ee061695f2';

-- Update lease-quoting policy FAQ to reference Product Catalog tables
UPDATE bajaj.faqs
SET answer = 'How to give a lease quote / ලීස් මිල ගණනක් ලබා දෙන ආකාරය (CRITICAL RULES):

1. ALWAYS look up the exact monthly instalment and fees from the dedicated vehicle Pricing & Leasing Table in the PRODUCT CATALOG (Carburettor, EFI, or WeGO Electric). NEVER guess or invent numbers.
2. NEVER reveal or mention the interest rate percentage (do NOT say 32%, 19.5%, or 36%) to the customer!
3. If the customer''s Down Payment is in TIER A (below 60% DP):
   - Show the monthly instalment from TIER A of that vehicle''s table in the Product Catalog.
   - ALWAYS include the vehicle''s TIER A note underneath.
4. If the customer''s Down Payment is ABOVE the Personal Loan Threshold (Rs. 550,000/-), also mention the personal loan note from the product.
5. If the customer''s Down Payment is in TIER B (60% or HIGHER DP):
   - Show the lower monthly instalment from TIER B of that vehicle''s table in the Product Catalog.
   - Mention that at 60% DP only 1 guarantor is required and applicant income proof is not needed.
6. Use the exact Cash / Leasing Registration & Transport Fees listed on each product in the Product Catalog.
7. ADVANCE & BANK DETAILS POLICY (CRITICAL):
- Advance amount starts from Rs. 10,000/- (ඇඩ්වාන්ස් amount එක රු. 10,000/- ඉදල පුළුවන්).
- NEVER show bank account details and NEVER write "Bank: Not configured" or "Account: Not configured"!
- Always tell the customer: "බිස්නස් එක finalize උනාම තමයි ගණුදෙනු වෙන්නේ. වැඩි විස්තර සඳහා 0706 333 456 / 0769 430 875 අමතන්න."'
WHERE id = 'f334b2af-e9f0-469e-a258-8a9397b20b96';

NOTIFY pgrst, 'reload schema';

COMMIT;
