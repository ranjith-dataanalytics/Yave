
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secret = process.env.SUPABASE_SECRET_KEY;

    if (!url || !secret) {
      return NextResponse.json(
        { error: "Server configuration is missing." },
        { status: 500 }
      );
    }

    const supabase = createClient(url, secret);
    const body = await request.json();
    const { customer, items } = body;

    if (
      !customer?.name?.trim() ||
      !/^[0-9]{10}$/.test(customer.phone || "") ||
      !customer?.email?.trim() ||
      !customer?.address?.trim() ||
      !customer?.city?.trim() ||
      !customer?.state?.trim() ||
      !/^[0-9]{6}$/.test(customer.pincode || "") ||
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50
    ) {
      return NextResponse.json(
        { error: "Please provide valid customer and order details." },
        { status: 400 }
      );
    }

    const quantities = new Map<number, number>();

    for (const item of items) {
      const id = Number(item.id);
      const quantity = Number(item.quantity);

      if (
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        !Number.isSafeInteger(quantity) ||
        quantity <= 0 ||
        quantity > 100
      ) {
        return NextResponse.json(
          { error: "Invalid product or quantity." },
          { status: 400 }
        );
      }

      quantities.set(id, (quantities.get(id) || 0) + quantity);
    }

    if (Array.from(quantities.values()).some(q => q > 100)) {
      return NextResponse.json(
        { error: "Maximum quantity per product is 100." },
        { status: 400 }
      );
    }

    const ids = Array.from(quantities.keys());

    const { data: products, error: productError } = await supabase
      .from("products")
      .select("id, name, price, image_url, stock, is_active")
      .in("id", ids);

    if (productError || !products || products.length !== ids.length) {
      return NextResponse.json(
        { error: "Could not verify products." },
        { status: 400 }
      );
    }

    let subtotal = 0;

    for (const product of products) {
      const quantity = quantities.get(Number(product.id)) || 0;

      if (!product.is_active || product.stock < quantity) {
        return NextResponse.json(
          { error: `${product.name} is unavailable or has insufficient stock.` },
          { status: 400 }
        );
      }

      subtotal += Number(product.price) * quantity;
    }

    const delivery = subtotal >= 1999 ? 0 : 60;
    const total = subtotal + delivery;

    const cleanItems = Array.from(quantities, ([id, quantity]) => ({
      id,
      quantity,
    }));

    const { data: orderId, error: orderError } = await supabase.rpc(
      "create_yave_order",
      {
        p_customer: {
          name: customer.name.trim(),
          phone: customer.phone,
          email: customer.email.trim(),
          address: customer.address.trim(),
          city: customer.city.trim(),
          state: customer.state.trim(),
          pincode: customer.pincode,
        },
        p_items: cleanItems,
        p_subtotal: subtotal,
        p_delivery: delivery,
        p_total: total,
      }
    );

    if (orderError) {
      console.error("Order creation error:", orderError);

      return NextResponse.json(
        { error: orderError.message.includes("Insufficient stock")
          ? orderError.message
          : "Could not create your order. Please try again." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      orderId,
      total,
      paymentStatus: "pending",
      expiresInMinutes: 20,
    });
  } catch (error) {
    console.error("Checkout error:", error);

    return NextResponse.json(
      { error: "Something went wrong while placing your order." },
      { status: 500 }
    );
  }
}
