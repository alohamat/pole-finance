type GlowButtonProps = {
    children?: React.ReactNode
}

export default function GlowButton({ children }: GlowButtonProps) {
    return (
        <button
         className="bg-linear-to-br shadow-[0_0_40px_rgba(61,255,160,0.2)] hover:shadow-[0_0_60px_rgba(61,255,160,0.35)] from-green-500 to-sky-400 px-4 py-2 rounded-2xl cursor-pointer hover:scale-110 transition duration-300">
            {children}</button>
    )
}