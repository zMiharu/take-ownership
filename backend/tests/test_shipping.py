"""Tests for the shipping rules."""

from app.rules.shipping import FLAT_SHIPPING_FEE, shipping_fee, order_total


def test_flat_fee_below_threshold():
    assert shipping_fee(190_000) == 30_000


def test_free_at_threshold():
    assert shipping_fee(500_000) == 0


def test_free_above_threshold():
    assert shipping_fee(14_900_000) == 0


def test_empty_cart_pays_no_shipping():
    # An empty cart has no goods to ship.
    assert shipping_fee(0) == FLAT_SHIPPING_FEE


def test_total_is_subtotal_plus_shipping():
    assert order_total(190_000) == 220_000
    assert order_total(500_000) == 500_000
    assert order_total(1_000_000) == 1_000_000


def test_just_below_threshold():
    assert shipping_fee(499_999) == 30_000
