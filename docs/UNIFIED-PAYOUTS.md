# Farmkeke payouts

## Before switching on live payments

- Confirm with Paystack that the marketplace arrangement is approved. For Nigeria, follow [Manual payouts](https://support.paystack.com/en/articles/2131074) and confirm **Settled to Balance** under Preferences. The dashboard cannot change that setting. A successful customer payment can still be awaiting settlement.
- Deploy Convex before publishing the admin website. Verify the webhook points to the corresponding deployment, uses the same Paystack mode as the server key and receives transfer events.
- Test with Paystack test credentials and a test database. Keep live and test deployments separate. Verify existing riders again in the live environment. A previous manual bank entry is insufficient.
- Reconcile older deliveries against any payments made outside Farmkeke before releasing them. The system cannot identify external bank payments. Do not select deliveries already paid elsewhere.
- Restrict rider bank changes to trusted rider managers and payout releases to authorised finance staff. Review existing custom roles with the release permission, which now covers both recipient types.

## Daily use

1. Under **Riders**, create or edit a rider. Select the bank, enter the account number and choose **Verify with Paystack**. Compare the returned name with the approved payee before saving. Verification expires after 15 minutes. Editing a profile with empty bank fields keeps the existing destination.
2. Assign the rider and set delivery pricing before sending the bill. A later reassignment moves unpaid delivery earnings to the assigned rider. Pickups are excluded.
3. Under **Money → Payouts**, review the NGN balance and reserves. The estimate excludes unsettled collections and may count pending transfers or refunds already debited. It is not a profit calculation. Check Paystack before withdrawing.
4. Use **All payouts**, **Farmers** or **Riders**. Farmer and rider releases are independent. A customer or staff member must confirm receipt. Open disputes and holds block release. A resolved product dispute may become eligible again after the refund is processed. Non-delivery disputes require review.
5. Select up to 100 confirmed deliveries for one rider. Check the bank, order numbers, gross fee, transfer charge, net amount and total debit. A grouped payout incurs one transfer fee. If the total cannot cover the fee, combine it with another delivery. A standalone ₦10 delivery cannot fund a ₦10 transfer charge and still pay a positive amount.
6. Rider and farmer earnings cover the [Paystack transfer fee](https://support.paystack.com/en/articles/2130370). The balance check reserves the [statutory stamp duty](https://support.paystack.com/en/articles/7573314) separately for Farmkeke on qualifying transfers. The dashboard does not deduct this levy from the recipient.
7. Check **History & retries** for the final result. A submission alone is not proof of payment. Use **Check status** for a pending transfer. If Paystack asks for an OTP, complete approval in Paystack. Never initiate a second transfer for an unresolved reference.
8. For a failed or reversed transfer, verify the original reference in Paystack and the current beneficiary before retrying. Enter the reason. If Paystack has already paid the beneficiary, escalate to finance for reconciliation.

Search applies to loaded history. Load older transfers for earlier records. The date filter uses Lagos time. A queue limit warning means the reserve calculation is incomplete.
