import {
    Activity,
    ShieldCheck,
    ServerCrash,
    LayoutDashboard,
    Users,
} from 'lucide-react';

export default function Navbar({
    isOnline,
    activeSection,
    onSectionChange,
}) {
    return (
        <nav className="fixed top-0 z-50 w-full border-x-0 border-b border-t-0 border-white glass-panel rounded-none px-4 py-3">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                
                {/* Branding */}
                <div className="flex min-w-0 items-center space-x-3">
                    <div className="rounded-lg border border-emerald-200 bg-emerald-100/80 p-2 shadow-sm">
                        <Activity className="h-6 w-6 text-status-safe" />
                    </div>

                    <div className="hidden sm:block">
                        <h1 className="text-xl font-bold tracking-tight text-slate-900">
                            Eco-Watch
                        </h1>

                        <p className="text-xs font-medium text-slate-500">
                            Harmful Algal Bloom Early Warning System
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/70 p-1">
                    <button
                        type="button"
                        onClick={() =>
                            onSectionChange('dashboard')
                        }
                        className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                            activeSection === 'dashboard'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'text-slate-600 hover:bg-slate-100'
                        }`}
                    >
                        <LayoutDashboard className="h-4 w-4" />
                        <span className="hidden md:inline">
                            Dashboard
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            onSectionChange('citizen-science')
                        }
                        className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                            activeSection === 'citizen-science'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'text-slate-600 hover:bg-slate-100'
                        }`}
                    >
                        <Users className="h-4 w-4" />
                        <span className="hidden md:inline">
                            Citizen Science
                        </span>
                    </button>
                </div>

                {/* API Status */}
                <div className="flex shrink-0 items-center space-x-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 shadow-sm">
                    {isOnline ? (
                        <>
                            <ShieldCheck className="h-4 w-4 text-status-safe" />

                            <span className="hidden text-xs font-semibold uppercase tracking-wide text-status-safe sm:inline">
                                API Online
                            </span>

                            <span className="relative ml-1 flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-status-safe opacity-75"></span>
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-status-safe"></span>
                            </span>
                        </>
                    ) : (
                        <>
                            <ServerCrash className="h-4 w-4 text-status-critical" />

                            <span className="hidden text-xs font-semibold uppercase tracking-wide text-status-critical sm:inline">
                                API Offline
                            </span>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}