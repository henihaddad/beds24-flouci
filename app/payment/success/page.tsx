export default function PaymentSuccess() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-green-50">
      <div className="text-center p-8 bg-white rounded-2xl shadow-md max-w-sm w-full">
        <div className="text-5xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-green-700 mb-2">Payment Successful</h1>
        <p className="text-gray-600">
          Your payment has been received and your booking is confirmed. You will
          receive a confirmation email shortly.
        </p>
      </div>
    </main>
  );
}
