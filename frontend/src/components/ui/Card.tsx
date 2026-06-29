import { formatter } from "../../services/Money"

type CardProps = {
    title: string;
    money: number; // CENTS
    description?: string;
    element?: React.ReactNode
}


export default function Card({ title, money, description, element }:CardProps) {
    return (
        <div className="flex flex-col gap-3 bg-gray-800/50 border border-green-500 shadow-[0_0_40px_rgba(61,255,160,0.2)] hover:shadow-[0_0_60px_rgba(61,255,160,0.35)] rounded-3xl p-4">
            <p className="font-mono text-gray-400">{title}</p>
            <h1 className="font-mono text-green-500">{formatter.format(money / 100)}</h1>
            <h3 className="font-mono text-green-500">{description}</h3>
            {element}
        </div>
    )
}