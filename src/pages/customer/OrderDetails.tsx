import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Package, 
  Truck, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Phone, 
  MessageSquare,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import { motion } from 'motion/react';
import { api } from '../../services/api';
import { Order, ROUTES } from '../../types';
import { toast } from 'sonner';

const OrderDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const unsubscribe = api.subscribeToOrder(id, (updatedOrder) => {
      setOrder(updatedOrder);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-900">Order not found</h2>
        <button 
          onClick={() => navigate(ROUTES.CUSTOMER.ORDERS)}
          className="mt-4 text-emerald-600 font-semibold"
        >
          Back to Orders
        </button>
      </div>
    );
  }

  const getStatusStep = () => {
    switch (order.status) {
      case 'pending': return 0;
      case 'confirmed': return 1;
      case 'ready': return 2;
      case 'assigned':
      case 'picked_up':
      case 'on_the_way': return 3;
      case 'delivered': return 4;
      default: return 0;
    }
  };

  const steps = [
    { label: 'Pending', icon: Clock },
    { label: 'Confirmed', icon: CheckCircle },
    { label: 'Ready', icon: Package },
    { label: 'On the Way', icon: Truck },
    { label: 'Delivered', icon: CheckCircle },
  ];

  const currentStep = getStatusStep();

  return (
    <div className="max-w-3xl mx-auto pb-12">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-500 hover:text-slate-900 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back
      </button>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Order #{order.id.slice(-6).toUpperCase()}</h1>
            <p className="text-slate-500 text-sm">Placed on {new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <div className="px-4 py-1.5 bg-emerald-50 text-emerald-700 rounded-full text-sm font-bold capitalize">
            {order.status.replace('_', ' ')}
          </div>
        </div>

        {/* Tracking Progress */}
        <div className="p-6 bg-slate-50 border-b border-slate-100">
          <div className="relative flex justify-between">
            {/* Progress Line */}
            <div className="absolute top-5 left-0 w-full h-0.5 bg-slate-200">
              <div 
                className="h-full bg-emerald-500 transition-all duration-500" 
                style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
              />
            </div>

            {steps.map((step, index) => (
              <div key={step.label} className="relative flex flex-col items-center gap-2 z-10">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  index <= currentStep ? 'bg-emerald-500 text-white' : 'bg-white border-2 border-slate-200 text-slate-400'
                }`}>
                  <step.icon className="w-5 h-5" />
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${
                  index <= currentStep ? 'text-emerald-600' : 'text-slate-400'
                }`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Order Items */}
        <div className="p-6">
          <h3 className="font-bold text-slate-900 mb-4">Items</h3>
          <div className="space-y-4">
            {order.items?.map((item) => (
              <div key={item.id} className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
                    <Package className="w-6 h-6 text-slate-400" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{item.medicineName}</h4>
                    <p className="text-slate-500 text-xs">Qty: {item.quantity}</p>
                  </div>
                </div>
                <span className="font-bold text-slate-900">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-slate-100 space-y-2">
            <div className="flex justify-between text-sm text-slate-500">
              <span>Subtotal</span>
              <span>₹{order.totalAmount - 40}</span>
            </div>
            <div className="flex justify-between text-sm text-slate-500">
              <span>Delivery Fee</span>
              <span>₹40</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-slate-900 pt-2">
              <span>Total</span>
              <span>₹{order.totalAmount}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Delivery Info */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-emerald-600" />
            Delivery Address
          </h3>
          <p className="text-slate-600 text-sm leading-relaxed">
            {order.deliveryAddress.locality}, {order.deliveryAddress.area}<br />
            {order.deliveryAddress.city}, {order.deliveryAddress.state} - {order.deliveryAddress.pincode}
          </p>
        </div>

        {/* Pharmacy Info */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Package className="w-4 h-4 text-emerald-600" />
            Pharmacy Details
          </h3>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-bold text-slate-900 text-sm">{order.pharmacyName || 'Pharmacy'}</h4>
              <p className="text-slate-500 text-xs">Preparing your order</p>
            </div>
            <div className="flex gap-2">
              <button className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors">
                <Phone className="w-4 h-4" />
              </button>
              <button className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-colors">
                <MessageSquare className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Support Section */}
      <div className="mt-8 p-6 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-emerald-600 shadow-sm">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-emerald-900">Need help with this order?</h4>
            <p className="text-emerald-700 text-sm">Our support team is available 24/7</p>
          </div>
        </div>
        <button className="px-6 py-2 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-200">
          Contact Support
        </button>
      </div>
    </div>
  );
};

export default OrderDetails;
