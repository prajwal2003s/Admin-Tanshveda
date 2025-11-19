"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from 'next/navigation';
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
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
            customers (name, email, phone),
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

      // Send WhatsApp message (simulate)
      const message = `🎉 Hi ${order.customers.name}! Your payment for order ${order.order_number} has been received. Your order is being prepared. Thank you! 🙏`;
      console.log("WhatsApp Message:", message);
      alert(`WhatsApp message sent: "${message}"`);

      setOrder({ ...order, payment_status: "completed" });
      
      setTimeout(() => {
        router.push(`/orders/${orderId}/receipt`);
      }, 1500);
    } catch (error) {
      console.error("Error updating payment status:", error);
    }
  };

  const handlePaymentPending = async () => {
    try {
      // Send WhatsApp message (simulate)
      const message = `Hi ${order.customers.name}, Payment for your order ${order.order_number} (₹${order.total_amount}) is not yet received. Please update your payment details here: [payment-link]`;
      console.log("WhatsApp Message:", message);
      alert(`WhatsApp message sent: "${message}"`);
    } catch (error) {
      console.error("Error sending message:", error);
    }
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

      // Send WhatsApp message
      const message = `📦 Hi ${order.customers.name}! Your order ${order.order_number} has been dispatched! Track your shipment here: ${trackingLink}`;
      console.log("WhatsApp Message:", message);
      alert(`WhatsApp message sent: "${message}"`);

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
      alert("Please select a review date");
      return;
    }

    try {
      const { error } = await supabase
        .from("orders")
        .update({ status: "delivered" })
        .eq("id", orderId);

      if (error) throw error;

      // Send WhatsApp message
      const message = `✅ Hi ${order.customers.name}! Your order ${order.order_number} has been delivered! We would love to hear your feedback after ${reviewDate}. 🌟`;
      console.log("WhatsApp Message:", message);
      alert(`WhatsApp message sent: "${message}"`);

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
        <div className="mb-8">
          <Link href="/orders">
            <Button variant="outline" className="border-amber-300">← Back to Orders</Button>
          </Link>
        </div>

        {/* Order Header */}
        <Card className="border-amber-200 bg-white mb-8">
          <CardHeader className="bg-amber-50 border-b border-amber-200">
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-2xl text-amber-900">{order.order_number}</CardTitle>
                <p className="text-amber-700 mt-1">Order ID: {order.id}</p>
              </div>
              <div className="text-right">
                <Badge className="bg-amber-600 text-white mb-2">{order.status.toUpperCase()}</Badge>
                <Badge className="ml-2 bg-green-600 text-white">{order.payment_status.toUpperCase()}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-amber-900 mb-2">Customer Details</h3>
                <p className="text-gray-700">{order.customers.name}</p>
                <p className="text-gray-600">{order.customers.email}</p>
                <p className="text-gray-600">{order.customers.phone}</p>
              </div>
              <div>
                <h3 className="font-semibold text-amber-900 mb-2">Order Information</h3>
                <p className="text-gray-700">Product: {order.product_name}</p>
                <p className="text-gray-700">Quantity: {order.product_quantity}</p>
                <p className="text-amber-900 font-bold text-lg">₹{order.total_amount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Management */}
        <Card className="border-amber-200 bg-white mb-8">
          <CardHeader className="bg-blue-50 border-b border-blue-200">
            <CardTitle className="text-amber-900">Payment Management</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <Button
                onClick={handlePaymentDone}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                ✓ Payment Done
              </Button>
              <Button
                onClick={handlePaymentPending}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                ⚠ Payment Not Received
              </Button>
            </div>
            <p className="text-sm text-gray-600 mt-4">
              Clicking these buttons will send automated WhatsApp messages to the customer.
            </p>
          </CardContent>
        </Card>

        {/* Dispatch Management */}
        <Card className="border-amber-200 bg-white mb-8">
          <CardHeader className="bg-purple-50 border-b border-purple-200">
            <CardTitle className="text-amber-900">Dispatch & Tracking</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Enter tracking link (e.g., https://tracking.com/ABC123)"
                  value={trackingLink}
                  onChange={(e) => setTrackingLink(e.target.value)}
                  className="border-amber-200"
                />
              </div>
              <Button
                onClick={handleDispatch}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                Dispatch & Send Link
              </Button>
            </div>
            {order.tracking_number && (
              <p className="text-sm text-green-600 mt-4">
                ✓ Tracking Link: {order.tracking_number}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Delivery & Review */}
        <Card className="border-amber-200 bg-white">
          <CardHeader className="bg-emerald-50 border-b border-emerald-200">
            <CardTitle className="text-amber-900">Delivery & Reviews</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-amber-900 mb-2">
                  Request Review After (Days)
                </label>
                <Input
                  type="number"
                  placeholder="e.g., 30"
                  value={reviewDate}
                  onChange={(e) => setReviewDate(e.target.value)}
                  className="border-amber-200"
                  min="1"
                  max="365"
                />
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleDelivered}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white h-10"
                >
                  Mark as Delivered
                </Button>
              </div>
            </div>
            {order.status === "delivered" && (
              <p className="text-sm text-green-600 mt-4">
                ✓ Order marked as delivered. Customer will be asked for review after the specified days.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
