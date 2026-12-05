
import { Link } from 'react-router-dom'
import {
  Bot,
  CloudRain,
  Map,
  Waves,
  ArrowUpRight,
  Satellite,
  Sprout
} from 'lucide-react'

const chips = [
  { to: '/map', icon: Map, label: 'Satellite Intelligence' },
  { to: '/flood', icon: Waves, label: 'Flood Monitoring' },
  { to: '/rainfall', icon: CloudRain, label: 'Rainfall Analytics' },
  { to: '/assistant', icon: Bot, label: 'AI Kisan Assistant' },
]

export default function Hero() {
  return (
    <section className="
      relative isolate mb-6
      flex min-h-[440px] lg:min-h-[480px]
      items-center justify-center
      overflow-hidden rounded-3xl
      border border-green-900/10 shadow-xl
    ">

      {/* Background Image */}
      <img
        src="/images/front-bg.webp"
        alt="Bihar agriculture landscape"
        className="
          absolute inset-0 z-0
          h-full w-full
          object-cover object-center
        "
      />

      {/* Subtle Image Overlay */}
      <div className="absolute inset-0 z-10 bg-black/[0.04]" />

      {/* Center Content */}
      <div className="
        relative z-20 flex w-full
        items-center justify-center
        px-4 py-8 sm:px-8 sm:py-10
      ">

        {/* Main Rectangle Card */}
<div className="
  w-full max-w-[760px]
rounded-[24px]
border border-white/40
bg-[#fffdf5]/25
p-5 sm:p-7 lg:p-8
shadow-2xl
backdrop-blur-sm
">

          {/* Top Labels */}
          <div className="
            flex flex-wrap items-center
            justify-center gap-2 sm:gap-3
          ">

            <span className="
              inline-flex items-center gap-2
              rounded-full bg-green-800/10
              px-3 py-2
              text-[10px] sm:text-xs
              font-extrabold tracking-wider
              text-green-900
            ">
              <Sprout size={15} />
              MAGADHA AGRI INTELLIGENCE
            </span>

            <span className="
              inline-flex items-center gap-2
              text-[10px] sm:text-xs
              font-bold text-green-800
            ">
              <span className="
                h-2 w-2 rounded-full
                animate-pulse bg-green-500
              " />
              SMART AGRICULTURE PLATFORM
            </span>

          </div>

          {/* Subtitle */}
          <p className="
            mt-5 sm:mt-6
            text-center font-display
            text-sm sm:text-base
            font-bold text-green-800
          ">
            Greetings from Bihar · Land of Magadha
          </p>

          {/* Main Heading */}
          <h1 className="
            mt-3
            text-center font-display
            text-3xl sm:text-4xl lg:text-5xl
            font-black leading-[1.12]
            tracking-tight
            text-green-950
          ">
            From Ancient Roots to

            <span className="block text-[#b58a13]">
              Intelligent Agriculture.
            </span>
          </h1>

          {/* Description */}
          <p className="
            mx-auto mt-4
            max-w-xl
            text-center
            text-xs sm:text-sm
            leading-6 sm:leading-7
            text-slate-800
          ">
            Empowering Bihar's agricultural future through satellite
            intelligence, AI-driven insights and real-time environmental
            monitoring. Smarter decisions for a greener tomorrow.
          </p>

          {/* Feature Navigation */}
          <div className="
            mx-auto mt-6
            grid max-w-xl
            grid-cols-1 sm:grid-cols-2
            gap-2.5 sm:gap-3
          ">

            {chips.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                className="
                  group flex min-h-[48px]
                  items-center justify-between
                  gap-2 rounded-xl
                  border border-green-800/15
                  bg-white/90
                  px-3 sm:px-4 py-3
                  text-xs sm:text-sm
                  font-bold text-green-950
                  shadow-sm
                  transition-all duration-300
                  hover:-translate-y-1
                  hover:bg-green-800
                  hover:text-white
                  hover:shadow-lg
                "
              >

                <span className="flex items-center gap-2 sm:gap-3">
                  <Icon size={18} />
                  {label}
                </span>

                <ArrowUpRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />

              </Link>
            ))}

          </div>

          {/* Footer */}
          <div className="
            mt-6 sm:mt-7
            flex flex-wrap
            items-center justify-between
            gap-3 border-t
            border-green-900/15 pt-4
          ">

            <span className="
              flex items-center gap-2
              text-[10px] sm:text-xs
              font-bold tracking-wider
              text-green-900
            ">
              <Satellite size={15} />
              BIHAR • INDIA • AGRITECH
            </span>

            <span className="
              rounded-full
              bg-[#eee4c7]/90
              px-3 py-2
              text-[9px] sm:text-[10px]
              font-extrabold tracking-wider
              text-[#856510]
            ">
              BUILT FOR A GREENER FUTURE
            </span>

          </div>

        </div>
      </div>
    </section>
  )
}
