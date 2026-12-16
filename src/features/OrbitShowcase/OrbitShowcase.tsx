import {
    Pickaxe,
    IndianRupee,
    FileCheck2,
    Scale,
    Megaphone,
    ClipboardList,
    PackageCheck,
    Headset,
    TrendingUp,
    LayoutGrid,
    Calculator,
    Monitor,
} from 'lucide-react';

const ORBIT_ITEMS = [
    { label: 'Business Development', icon: Pickaxe },
    { label: 'Finance', icon: IndianRupee },
    { label: 'Budget', icon: FileCheck2 },
    { label: 'Legal', icon: Scale },
    { label: 'Marketing', icon: Megaphone },
    { label: 'Procurement', icon: ClipboardList },
    { label: 'Operation', icon: PackageCheck },
    { label: 'Pre Sales', icon: Headset },
    { label: 'Sales', icon: TrendingUp },
    { label: 'CRM', icon: LayoutGrid },
    { label: 'Accounts', icon: Calculator },
    { label: 'Information Technology', icon: Monitor },
];

const OrbitShowcase = ({ logo }: { logo: string }) => {
    const outerRadius = 215;

    return (
        <div className="relative flex items-center justify-center w-[500px] h-[500px] select-none scale-75 sm:scale-90 lg:scale-100">
            {/* Custom Keyframes for Clockwise, Anti-clockwise & Counter-rotation */}
            <style>{`
        @keyframes spinClockwise {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spinAntiClockwise {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .orbit-cw {
          animation: spinClockwise 40s linear infinite;
        }
        .orbit-ccw {
          animation: spinAntiClockwise 40s linear infinite;
        }
        .inner-orbit-ccw {
          animation: spinAntiClockwise 18s linear infinite;
        }
      `}</style>

            {/* Outer Faint Ring */}
            <div className="absolute w-[430px] h-[430px] rounded-full border border-indigo-200/70" />
            <div className="absolute w-[475px] h-[475px] rounded-full border border-indigo-100/50" />

            {/* 1. OUTER ORBIT (Clockwise) */}
            <div className="absolute inset-0 flex items-center justify-center orbit-cw">
                {ORBIT_ITEMS.map((item, index) => {
                    const angle = (360 / ORBIT_ITEMS.length) * index - 90;
                    const IconComponent = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="absolute"
                            style={{
                                transform: `rotate(${angle}deg) translate(${outerRadius}px) rotate(${-angle}deg)`,
                            }}
                        >
                            <div className="orbit-ccw w-[84px] h-[84px] bg-white rounded-2xl shadow-[0_8px_24px_rgba(99,102,241,0.12)] border border-indigo-50 flex flex-col items-center justify-center p-2 text-center transition-transform hover:scale-105">
                                <IconComponent className="w-5 h-5 text-indigo-600 mb-1.5 stroke-[1.8]" />
                                <span className="text-[11px] font-semibold leading-tight text-gray-700">
                                    {item.label}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* 2. INNER ORBIT WITH DOTS (Anti-Clockwise) */}
            <div className="absolute w-[235px] h-[235px] rounded-full border border-dashed border-gray-300 inner-orbit-ccw">
                {/* Top-Left Dot */}
                <span className="absolute top-[22px] left-[28px] w-3 h-3 rounded-full bg-[#0ea5e9] shadow-sm" />
                {/* Top-Right Dot */}
                <span className="absolute top-[30px] right-[22px] w-2.5 h-2.5 rounded-full bg-[#0284c7] shadow-sm" />
                {/* Bottom-Right Dot */}
                <span className="absolute bottom-[25px] right-[26px] w-3.5 h-3.5 rounded-full bg-[#2563eb] shadow-sm" />
                {/* Bottom-Left Dot */}
                <span className="absolute bottom-[32px] left-[22px] w-2.5 h-2.5 rounded-full bg-[#1d4ed8] shadow-sm" />
            </div>

            {/* 3. CENTER LOGO CIRCLE */}
            <div className="relative z-10 w-36 h-36 rounded-full bg-white shadow-[0_12px_35px_rgba(0,0,0,0.08)] border border-gray-100 flex items-center justify-center p-5">
                <img
                    src={logo}
                    alt="Company Logo"
                    className="w-20 h-20 object-contain"
                />
            </div>
        </div>
    );
};

export default OrbitShowcase;  