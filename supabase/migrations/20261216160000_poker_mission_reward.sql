-- #798: mission receipts live on mission rows, not in bonus_claims.
-- Keep the deferred campaign quota check for PROMO_BONUS unchanged.
alter type public.chips_tx_type add value if not exists 'POKER_MISSION_REWARD';
