-- #1595 Paired awards use referral_pairs as the receipt, independently of campaign quotas.
-- No transfers, switches or grants change in this migration.
alter type public.chips_tx_type add value if not exists 'POKER_REFERRAL_REWARD';
