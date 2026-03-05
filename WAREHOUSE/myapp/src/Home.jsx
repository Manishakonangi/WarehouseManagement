import { useNavigate } from "react-router-dom";
import logisticsVideo from "./assets/4294436-uhd_3840_2160_25fps.mp4";

export default function Home() {
  const navigate = useNavigate();

  const goToLogin = () => {
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-950 to-black text-white">


      <header className="flex items-center justify-between px-10 py-4 bg-black/90 backdrop-blur-md border-b border-gray-800">
        <h1 className="text-2xl font-bold text-blue-500">LogisticsHub</h1>

        <div className="flex items-center gap-4">
          <button
            onClick={goToLogin}
            className="bg-blue-600 hover:bg-blue-700 px-5 py-2 rounded-md font-semibold transition"
          >
            New Entry
          </button>
          <img
            src="https://cdn-icons-png.flaticon.com/512/847/847969.png"
            className="w-9 h-9 rounded-full bg-gray-700"
            alt="avatar"
          />
        </div>
      </header>

      
      <section className="flex flex-col md:flex-row items-center justify-between px-14 py-20 gap-16">
        <div className="max-w-xl">
          <h1 className="text-5xl font-extrabold leading-tight">
            Next-Gen Inventory <br />
            <span className="text-blue-500">Optimization</span>
          </h1>

          <p className="mt-6 text-lg text-gray-300 leading-relaxed">
            Streamline stock entry, auditing, and dispatching with real-time
            precision in a sleek dark-mode environment. Maximize your warehouse
            efficiency today.
          </p>

          <div className="mt-8 flex gap-5">
            <button
              onClick={goToLogin}
              className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-md font-semibold transition"
            >
              Enter System
            </button>
            <button className="border border-blue-500 text-blue-400 px-6 py-3 rounded-md hover:bg-blue-500 hover:text-white transition">
              View Analytics
            </button>
          </div>

          <div className="mt-14 grid grid-cols-3 gap-10">
            <div>
              <h3 className="text-3xl font-bold text-blue-500">99.8%</h3>
              <p className="text-gray-400 mt-1">Inventory Accuracy</p>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-blue-500">24/7</h3>
              <p className="text-gray-400 mt-1">System Uptime</p>
            </div>
            <div>
              <h3 className="text-3xl font-bold text-blue-500">15ms</h3>
              <p className="text-gray-400 mt-1">Sync Latency</p>
            </div>
          </div>
        </div>

        <div className="w-full md:w-1/2 rounded-xl overflow-hidden shadow-2xl border border-gray-800">
          <video
            src={logisticsVideo}
            autoPlay
            muted
            loop
            controls
            className="w-full h-[320px] object-cover"
          />
        </div>
      </section>

    
      <section className="px-14 py-16">
        <div className="flex justify-between items-center mb-10">
          <h2 className="text-3xl font-bold">Warehouse Categories</h2>
          <span className="text-blue-400 hover:underline cursor-pointer">
            View All →
          </span>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            ["General Warehouses", "High velocity dispatching designed for rapid stock turnover and cross-docking operations.", "ACTIVE UNITS 142"],
            ["Hazardous Warehouses", "Secure storage areas for imported goods awaiting customs clearance with strict audit trails.", "ACTIVE UNITS 89"],
            ["Cold Storage", "Temperature controlled zones monitored for perishable inventory with IoT sensors.", "ACTIVE UNITS 34"],
          ].map((item, i) => (
            <div
              key={i}
              className="bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-xl border border-gray-700 shadow-lg hover:scale-[1.02] transition"
            >
              <h4 className="text-xl font-semibold text-blue-400 mb-3">
                {item[0]}
              </h4>
              <p className="text-gray-300 mb-4 leading-relaxed">{item[1]}</p>
              <span className="text-green-400 font-bold text-sm">
                {item[2]}
              </span>
            </div>
          ))}
        </div>
      </section>

    
      <section className="px-14 py-16">
        <div className="flex justify-between items-center mb-10">
          <h2 className="text-3xl font-bold">Live Storage Insights</h2>
          <span className="text-green-400 font-semibold">● Live Updates</span>
        </div>

        <div className="grid md:grid-cols-4 gap-8 items-stretch">

 
  <div className="md:col-span-2 bg-gradient-to-br from-blue-950 to-gray-900 p-8 rounded-xl border border-gray-700 shadow-xl">
    <div className="flex justify-between mb-3">
      <h4 className="font-semibold">Total Warehouse Capacity</h4>
      <span className="text-blue-400 font-bold">85%</span>
    </div>
    <p className="text-gray-400 mb-6">Across all active zones</p>

    <div className="space-y-5">
      <div>
        <p className="text-sm">Zone A (General)</p>
        <div className="h-2 bg-gray-700 rounded">
          <div className="h-2 bg-blue-500 w-10/12 rounded"></div>
        </div>
        <small className="text-gray-400">12,450 / 15,000 pallets</small>
      </div>

      <div>
        <p className="text-sm">Zone B (Hazardous)</p>
        <div className="h-2 bg-gray-700 rounded">
          <div className="h-2 bg-purple-500 w-4/5 rounded"></div>
        </div>
        <small className="text-gray-400">4,100 / 5,000 pallets</small>
      </div>

      <div>
        <p className="text-sm">Zone C (Cold Storage)</p>
        <div className="h-2 bg-gray-700 rounded">
          <div className="h-2 bg-red-500 w-[99%] rounded"></div>
        </div>
        <small className="text-gray-400">2,980 / 3,000 pallets</small>
      </div>
    </div>
  </div>

  <div className="md:col-span-2 grid grid-cols-3 gap-8">
    {[
      ["Pending Audits", "14 Batches"],
      ["Active Pickers", "32 Staff"],
      ["Ready for Dispatch", "450 Units"],
    ].map((box, i) => (
      <div
        key={i}
        className="bg-gradient-to-br from-blue-950 to-gray-900 p-8 rounded-xl border border-gray-700 shadow-xl flex flex-col justify-center"
      >
        <h4 className="font-semibold mb-2">{box[0]}</h4>
        <p className="text-blue-400 text-2xl font-bold">{box[1]}</p>
      </div>
    ))}
  </div>

</div>

      </section>

      <footer className="bg-black px-14 py-16 grid md:grid-cols-4 gap-12 border-t border-gray-800 text-sm">

  <div>
    <h3 className="text-xl font-bold text-blue-400 mb-3">LogisticsHub</h3>
    <p className="text-gray-400 mb-3 leading-relaxed">
      Optimizing global supply chains through intelligent warehouse
      management solutions.
    </p>
    <p className="text-gray-400">
      IndoSpace SKLL Logistics Park <br />
      Sulur, Coimbatore – 641016 <br />
      +91 98765 43210
    </p>
  </div>

  <div>
    <h4 className="font-semibold mb-4">Platform</h4>
    {["Dashboard","Inventory Audit","Dispatching","Reports & Analytics","API Documentation"].map((item,i)=>(
      <p key={i} className="text-gray-400 mb-2 hover:text-blue-400 cursor-pointer transition">
        {item}
      </p>
    ))}
  </div>

  <div>
    <h4 className="font-semibold mb-4">Support</h4>
    {["Help Center","System Status","Contact Support","Security"].map((item,i)=>(
      <p key={i} className="text-gray-400 mb-2 hover:text-blue-400 cursor-pointer transition">
        {item}
      </p>
    ))}
  </div>


  <div>
    <h4 className="font-semibold mb-4">Main Hub Location</h4>

    <iframe
      title="Warehouse Location"
      src="https://www.google.com/maps?q=IndoSpace%20SKLL%20Logistics%20Park%20Coimbatore&output=embed"
      className="w-full h-48 rounded-lg shadow-lg border-0"
      loading="lazy"
      allowFullScreen
    ></iframe>
  </div>

</footer>

    </div>
  );
}

