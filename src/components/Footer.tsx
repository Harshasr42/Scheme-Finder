import { LayoutDashboard } from "lucide-react";
import { Disclaimer } from "./Disclaimer";

export function Footer() {
  return (
    <footer className="bg-stone-100 border-t border-stone-200 py-12 mt-12">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-6 h-6 bg-emerald-600 rounded flex items-center justify-center">
            <LayoutDashboard className="text-white w-4 h-4" />
          </div>
          <span className="font-display font-bold text-lg">YojanaSetu</span>
        </div>
        <p className="text-stone-500 text-sm mb-2">Bridging the gap between government policies and citizens through AI.</p>
        <Disclaimer className="mb-6" />
        <div className="flex justify-center gap-8 text-stone-400 text-xs uppercase tracking-widest font-bold">
          <a href="#" className="hover:text-emerald-600">Schemes</a>
          <a href="#" className="hover:text-emerald-600">About</a>
          <a href="#" className="hover:text-emerald-600">Contact</a>
          <a href="#" className="hover:text-emerald-600">Privacy</a>
        </div>
      </div>
    </footer>
  );
}
