import { AuroraBackground } from "../components/AuroraBeam"
import Navbar from "../components/Navbar"
import GlowButton from "../components/ui/GlowButton"
import { GlassDiv } from "../components/GlassDiv"
import Card from "../components/ui/Card"

export default function LandingPage() {
    return (
        <AuroraBackground className="min-h-screen flex flex-col justify-center items-center font-sf">
            <Navbar />
            <div className="flex-col flex items-center justify-center w-lg h-fit bg-white/1 text-center gap-7">
                <h1 className="text-white text-7xl font-semibold">
                    Clareza onde<br /> <h1 className="bg-linear-to-r from-green-500 to-sky-400 text-transparent bg-clip-text">
                        o dinheiro vai
                    </h1>
                </h1>
                <h2 className="text-white">Visualize seus gastos, defina metas e tome decisões financeiras com precisão — tudo em um painel que respira frio e clareza.</h2>
                <GlowButton>Começar agora</GlowButton>
                <GlassDiv className="flex gap-10">
                    <Card title="Receita" money={150000} description="+39% do que o último mês"/>
                </GlassDiv>
            </div>
        </AuroraBackground>
    )
}