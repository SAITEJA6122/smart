import Order from "../models/Order.js";
import Food from "../models/Food.js";

export const createOrder = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "items array is required" });
    }

    let total = 0;
    const lineItems = [];

    for (const line of items) {
      const { foodId, quantity } = line;
      if (!foodId || !quantity || quantity < 1) {
        return res.status(400).json({ message: "Each item needs foodId and quantity >= 1" });
      }
      const food = await Food.findById(foodId);
      if (!food) {
        return res.status(400).json({ message: `Food not found: ${foodId}` });
      }
      const sub = food.price * quantity;
      total += sub;
      lineItems.push({
        food: food._id,
        quantity,
        price: food.price,
        name: food.name,
      });
    }

    const order = await Order.create({
      user: req.user._id,
      items: lineItems,
      total,
      status: "Pending",
    });

    const populated = await Order.findById(order._id).populate("items.food");
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to create order" });
  }
};

export const myOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate("items.food");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch orders" });
  }
};

export const allOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .sort({ createdAt: -1 })
      .populate("user", "name email")
      .populate("items.food");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch orders" });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = [
      "Pending",
      "Confirmed",
      "Preparing",
      "Out for delivery",
      "Delivered",
      "Cancelled",
    ];
    if (!status || !allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    order.status = status;
    await order.save();
    const populated = await Order.findById(order._id)
      .populate("user", "name email")
      .populate("items.food");
    res.json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update order" });
  }
};
