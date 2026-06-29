export default function Navbar() {
    return (
        <nav className="fixed top-0 min-w-full flex items-center justify-between bg-gray-900/80 h-12 font-sf">
            <div className="text-white font-bold ml-4">
                <h1>Pole Finance</h1>
            </div>
            <div className="text-white flex gap-5">
                <span>Recursos</span>
                <span>Sobre</span>
            </div>
            <div className="text-green-500 mr-4">
                <button>Entrar</button>
            </div>
        </nav>
    )
}