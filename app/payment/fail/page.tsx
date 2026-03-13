export default function PaymentFail() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-red-50">
      <div className="text-center p-8 bg-white rounded-2xl shadow-md max-w-sm w-full">
        <div className="text-5xl mb-4">❌</div>
        <h1 className="text-2xl font-bold text-red-700 mb-2">Payment Failed</h1>
        <p className="text-gray-600">
          Your payment could not be processed. Please try again or contact us
          for assistance.
        </p>
      </div>
    </main>
  );
}
