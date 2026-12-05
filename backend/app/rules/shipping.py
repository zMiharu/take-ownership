"""Shipping rules. The single place the shipping fee is computed.

Money is an integer number of VND.
"""

FREE_SHIPPING_FROM = 500_000
FLAT_SHIPPING_FEE = 30_000


def shipping_fee(subtotal: int) -> int:
    """Free from a 500.000 VND subtotal, otherwise 30.000 VND."""
    if subtotal >= FREE_SHIPPING_FROM:
        return 0
    return FLAT_SHIPPING_FEE


def order_total(subtotal: int) -> int:
    """Total = subtotal + shipping."""
    return subtotal + shipping_fee(subtotal)
