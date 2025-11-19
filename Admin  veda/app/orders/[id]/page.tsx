"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from 'next/navigation';
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [trackingLink, setTrackingLink] = useState("");
  const [reviewDate, setReviewDate] = useState("");
  const supabase = createClient();

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data, error } = await supabase
          .from("orders")
          .select(`
            *,
            customer:customers (name, email, phone),
            payments (*)
          `)
          .eq("id", orderId)
          .single();

        if (error) throw error;
        setOrder(data);
      } catch (error) {
        console.error("Error fetching order:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  const handlePaymentDone = async () => {
    try {
      const { error } = await supabase
        .from("orders")
        .update({ payment_status: "completed" })
        .eq("id", orderId);

      if (error) throw error;

      const message = `🎉 Hi ${order.customer.name}! Your payment for order ${order.order_number} has been received.`;
      alert(message);

      setOrder({ ...order, payment_status: "completed" });
      
      setTimeout(() => {
        router.push(`/orders/${orderId}/receipt`);
      }, 1000);
    } catch (error) {
      console.error("Error updating payment status:", error);
    }
  };

  const handlePaymentPending = async () => {
    const msg = `Hi ${order.customer.name}, Payment for your order ${order.order_number} is pending.`;
    alert(msg);
  };

  const handleDispatch = async () => {
    if (!trackingLink) {
      alert("Please enter a tracking link");
      return;
    }

    try {
      const { error } = await supabase
        .from("orders")
        .update({
          status: "shipped",
          tracking_number: trackingLink,
        })
        .eq("id", orderId);

      if (error) throw error;

      const msg = `📦 Hi ${order.customer.name}! Your order has been dispatched! Track here: ${trackingLink}`;
      alert(msg);

      setOrder({
        ...order,
        status: "shipped",
        tracking_number: trackingLink,
      });
      setTrackingLink("");
    } catch (error) {
      console.error("Error updating dispatch status:", error);
    }
  };

  const handleDelivered = async () => {
    if (!reviewDate) {
      alert("Please enter review date");
      return;
    }

    try {
      const { error } = await supabase
        .from("orders")
        .update({ status: "delivered" })
        .eq("id", orderId);

      if (error) throw error;

      const msg = `✅ Hi ${order.customer.name}! Your order is delivered! Review after ${reviewDate} days.`;
      alert(msg);

      setOrder({ ...order, status: "delivered" });
      setReviewDate("");
    } catch (error) {
      console.error("Error updating delivery status:", error);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;
  if (!order) return <div className="p-8">Order not found</div>;

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link href="/orders">
          <Button variant="outline">← Back</Button>
        </Link>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>{order.order_number}</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Name: {order.customer.name}</p>
            <p>Email: {order.customer.email}</p>
            <p>Phone: {order.customer.phone}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
