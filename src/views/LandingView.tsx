import { motion } from "motion/react";
import { ArrowRight, CheckCircle, FileText, Search } from "lucide-react";

const FEATURES = [
  { icon: Search, title: "Smart Discovery", desc: "Find schemes tailored to your profile automatically." },
  { icon: CheckCircle, title: "AI Eligibility", desc: "Instantly check if you qualify with high accuracy." },
  { icon: FileText, title: "Document Guide", desc: "Get a personalized checklist for applications." },
];

export function LandingView({ onStart }: { onStart: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="text-center py-12"
    >
      <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 leading-tight">
        Your Bridge to <span className="gradient-text">Welfare Benefits</span>
      </h1>
      <p className="text-xl text-stone-600 mb-10 max-w-2xl mx-auto">
        AI-powered platform that helps you discover, understand, and check your eligibility for thousands of Indian government schemes.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {FEATURES.map((item) => (
          <div key={item.title} className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <item.icon className="w-6 h-6" />
            </div>
            <h3 className="font-bold mb-2">{item.title}</h3>
            <p className="text-sm text-stone-500">{item.desc}</p>
          </div>
        ))}
      </div>

      <button
        onClick={onStart}
        className="bg-emerald-600 text-white px-8 py-4 rounded-full text-lg font-bold hover:bg-emerald-700 transition-all shadow-lg hover:shadow-emerald-200 flex items-center gap-2 mx-auto"
      >
        Start Your Profile <ArrowRight className="w-5 h-5" />
      </button>
    </motion.div>
  );
}
