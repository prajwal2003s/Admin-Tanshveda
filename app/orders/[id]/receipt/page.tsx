"use client";

import { useState, useEffect } from "react";
import { useParams } from 'next/navigation';
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";

export default function ReceiptPage() {
  const params = useParams();
  const orderId = params.id as string;
  const [order, setOrder] = useState<any>(null);
  const supabase = createClient();

  useEffect(() => {
    const fetchOrder = async () => {
      const { data } = await supabase
        .from("orders")
        .select(`*, customers (name, email, phone)`)
        .eq("id", orderId)
        .single();
      setOrder(data);
    };
    fetchOrder();
  }, [orderId]);

  if (!order) return <div>Loading Receipt...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-8 flex justify-center">
      {/* Print Button (Screen par dikhega, Print me nahi) */}
      <Button 
        className="fixed top-4 right-4 print:hidden bg-blue-600 text-white gap-2"
        onClick={() => window.print()}
      >
        <Printer size={16} /> Print Receipt
      </Button>

      {/* Receipt Paper */}
      <div className="bg-white w-[210mm] min-h-[297mm] p-12 shadow-lg print:shadow-none print:w-full">
        {/* Header */}
        <div className="text-center border-b pb-6 mb-6">
          <h1 className="text-4xl font-bold text-amber-900">TANSHVEDA</h1>
          <p className="text-gray-500">Natural & Ayurvedic Products</p>
          <p className="text-sm text-gray-400 mt-2">Receipt #{order.order_number}</p>
          <p className="text-sm text-gray-400">Date: {new Date(order.created_at).toLocaleDateString()}</p>
        </div>

        {/* Info Section */}
        <div className="flex justify-between mb-10">
          <div>
            <h3 className="font-bold text-gray-700 uppercase text-xs mb-2">Bill To:</h3>
            <p className="font-semibold text-lg">{order.customers?.name}</p>
            <p className="text-gray-600">{order.customers?.email}</p>
            <p className="text-gray-600">{order.customers?.phone}</p>
          </div>
          <div className="text-right">
             <h3 className="font-bold text-gray-700 uppercase text-xs mb-2">Payment Status:</h3>
             <span className={`px-3 py-1 rounded-full text-sm font-bold ${order.payment_status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
               {order.payment_status?.toUpperCase()}
             </span>
          </div>
        </div>

        {/* Table */}
        <table className="w-full mb-8">
          <thead>
            <tr className="border-b-2 border-gray-800">
              <th className="text-left py-3">Item Description</th>
              <th className="text-center py-3">Quantity</th>
              <th className="text-right py-3">Price</th>
              <th className="text-right py-3">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-gray-200">
              <td className="py-4">{order.product_name}</td>
              <td className="text-center py-4">{order.product_quantity}</td>
              <td className="text-right py-4">₹{order.total_amount / order.product_quantity}</td>
              <td className="text-right py-4 font-medium">₹{order.total_amount}</td>
            </tr>
          </tbody>
        </table>

        {/* Total */}
        <div className="flex justify-end">
          <div className="w-1/2 border-t pt-4">
            <div className="flex justify-between mb-2">
              <span>Subtotal</span>
              <span>₹{order.total_amount}</span>
            </div>
            <div className="flex justify-between mb-2 text-gray-500">
              <span>Tax (0%)</span>
              <span>₹0.00</span>
            </div>
            <div className="flex justify-between font-bold text-xl border-t border-gray-800 pt-4 mt-2">
              <span>Total</span>
              <span>₹{order.total_amount}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-20 text-center text-gray-500 text-sm">
          <p>Thank you for choosing Tanshveda!</p>
          <p>For support: contact@tanshveda.com</p>
        </div>
      </div>
    </div>
  );
}