"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from 'next/navigation';
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Printer, MessageCircle, CheckCircle, AlertCircle } from "lucide-react";

export default function OrderDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  // 1. Realtime Data Fetching
  useEffect(() => {
    const fetchOrder = async () => {
      const { data, error } = await supabase
        .from("orders")
        .select(`*, customers (name, email, phone)`) // Note: tumhare table me shayad 'customers' ya 'customer' relation hai, check kar lena
        .eq("id", orderId)
        .single();

      if (!error) setOrder(data);
      setLoading(false);
    };

    fetchOrder();

    // Realtime subscription taaki status change hote hi dikhe
    const channel = supabase
      .channel('order-detail-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` }, 
        (payload) => { fetchOrder() }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel) };
  }, [orderId]);

  // 2. WhatsApp Logic
  const handleWhatsAppCheck = () => {
    if (!order) return;

    const customerPhone = order.customers?.phone || ""; 
    // Phone formatting (India ke liye +91 ensure karein)
    const formattedPhone = customerPhone.replace(/\D/g, ''); // Sirf numbers rakhega
    const finalPhone = formattedPhone.length === 10 ? `91${formattedPhone}` : formattedPhone;

    const trackingLink = `https://www.tanshveda.com/track-order/${order.order_number}`;
    
    let message = "";

    if (order.payment_status === "completed") {
      message = `Hello ${order.customers?.name} 👋,\n\nApka payment receive ho gaya hai! ✅\nOrder ID: *${order.order_number}*\n\nAap apna order yahan track kar sakte hain:\n${trackingLink}\n\nThanks,\nTanshveda`;
    } else {
      message = `Hello ${order.customers?.name} 👋,\n\nApka Order ID: *${order.order_number}* pending hai kyunki payment complete nahi hua hai. ⚠️\n\nPlease payment complete karein taaki hum ise dispatch kar sakein.\n\nPayment Link: https://www.tanshveda.com/pay/${order.id}\n\nThanks,\nTanshveda`;
    }

    // WhatsApp Web kholna
    window.open(`https://wa.me/${finalPhone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  // 3. Go to Receipt Page
  const handleGenerateReceipt = () => {
    router.push(`/orders/${orderId}/receipt`);
  };

  if (loading) return <div className="p-10 flex justify-center">Loading details...</div>;
  if (!order) return <div className="p-10 text-red-500">Order not found!</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-6">
          <Link href="/orders">
            <Button variant="outline">← Back to Orders</Button>
          </Link>
          <div className="flex gap-3">
            <Button onClick={handleWhatsAppCheck} className="bg-green-600 hover:bg-green-700 text-white gap-2">
              <MessageCircle size={18} /> Check Payment & WhatsApp
            </Button>
            <Button onClick={handleGenerateReceipt} variant="secondary" className="gap-2">
              <Printer size={18} /> Generate Receipt
            </Button>
          </div>
        </div>

        {/* Details Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Main Order Info */}
          <Card className="md:col-span-2">
            <CardHeader className="bg-white border-b">
              <div className="flex justify-between">
                 <div>
                   <CardTitle className="text-xl">Order #{order.order_number}</CardTitle>
                   <p className="text-sm text-gray-500">Placed on {new Date(order.created_at).toLocaleDateString()}</p>
                 </div>
                 <Badge className={order.payment_status === 'completed' ? 'bg-green-600' : 'bg-red-500'}>
                    {order.payment_status?.toUpperCase()}
                 </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between border-b pb-4">
                <span className="font-medium">Product</span>
                <span>{order.product_name} (x{order.product_quantity})</span>
              </div>
              <div className="flex justify-between font-bold text-lg">
                <span>Total Amount</span>
                <span>₹{order.total_amount}</span>
              </div>
            </CardContent>
          </Card>

          {/* Customer Info */}
          <Card>
            <CardHeader className="bg-gray-100 border-b">
              <CardTitle className="text-md">Customer Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-3">
              <p><strong>Name:</strong> {order.customers?.name}</p>
              <p><strong>Email:</strong> {order.customers?.email}</p>
              <p><strong>Phone:</strong> {order.customers?.phone}</p>
              <div className="pt-4">
                {order.payment_status === 'completed' ? (
                  <div className="flex items-center text-green-600 gap-2 p-2 bg-green-50 rounded">
                    <CheckCircle size={16} /> Payment Verified
                  </div>
                ) : (
                  <div className="flex items-center text-red-600 gap-2 p-2 bg-red-50 rounded">
                    <AlertCircle size={16} /> Payment Pending
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}