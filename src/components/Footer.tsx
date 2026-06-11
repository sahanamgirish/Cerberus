export default function Footer() {
    return (
        <footer className="border-t border-white/10 mt-32 px-6 py-10">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-gray-400">

                <div>
                    © 2026 CERBERUS — Community Safety Platform
                </div>

                <div className="flex gap-6">
                    <button className="hover:text-white transition">
                        Privacy
                    </button>

                    <button className="hover:text-white transition">
                        Safety
                    </button>

                    <button className="hover:text-white transition">
                        Guidelines
                    </button>
                </div>

            </div>
        </footer>
    );
}