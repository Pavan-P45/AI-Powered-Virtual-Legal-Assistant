export default function DashboardHome() {
  return (
    // Outer div: Set background, ensure full height, and apply Flexbox for centering.
    // Changed 'items-start' to 'items-end' to align content to the bottom.
    <div 
      className="min-h-screen flex items-end justify-center bg-cover bg-top" 
      style={{ 
        backgroundImage: `url('/login.png')`, 
      }}
    >
      
      {/* Inner div: This is the content box, now slightly moved up from the very bottom
          using pb-12 (padding-bottom) for a little spacing. */}
      <div className="p-7 space-y-4 max-w-xl w-full text-center 
                      bg-white/85 backdrop-blur-sm rounded-xl shadow-2xl mb-12"> 
        
        {/* Content */}
        <h1 className="text-4xl font-bold text-gray-900">Dashboard</h1>
        
        <p className="text-lg text-gray-700 leading-relaxed line-clamp-2 overflow-hidden">
          Welcome To the **AI-Powered virtual legal assistant** for case analysis and Verdict Prediction!
          Use the sidebar to open Chat, Profile, or Settings.
        </p>
        
        <a
          href="/dashboard/chat"
          className="inline-block mt-4 rounded-lg bg-blue-600 px-8 py-3 text-xl font-semibold text-white 
                     hover:bg-blue-700 transition duration-300 shadow-lg"
        >
          Go to Chat
        </a>
      </div>
    </div>
  );
}