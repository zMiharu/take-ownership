"""Tests for the stock rules."""

from app.rules.stock import battery_required, can_buy, valid_battery


def test_cannot_buy_sold_out():
    assert not can_buy(0, 1)


def test_cannot_buy_more_than_stock():
    assert not can_buy(4, 5)


def test_can_buy_up_to_stock():
    assert can_buy(4, 4)
    assert can_buy(4, 1)


def test_cannot_buy_zero_or_negative():
    assert not can_buy(4, 0)
    assert not can_buy(4, -1)


def test_battery_required_for_devices():
    assert battery_required("laptop")
    assert battery_required("dien-thoai")
    assert battery_required("may-tinh-bang")
    assert not battery_required("phu-kien")


def test_valid_battery_bounds():
    assert valid_battery("laptop", 0)
    assert valid_battery("laptop", 100)
    assert not valid_battery("laptop", 101)
    assert not valid_battery("laptop", -1)
    assert not valid_battery("laptop", None)
    assert valid_battery("phu-kien", None)
    assert not valid_battery("phu-kien", 50)
