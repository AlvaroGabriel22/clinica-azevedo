import { Navbar } from '@/components/layout/navbar'
import { Footer } from '@/components/layout/footer'
import { HeroSection } from '@/components/landing/hero-section'
import { AboutSection } from '@/components/landing/about-section'
import { PsychologistsSection } from '@/components/landing/psychologists-section'
import { PlansSection } from '@/components/landing/plans-section'
import { HowItWorksSection } from '@/components/landing/how-it-works-section'

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <AboutSection />
        <HowItWorksSection />
        <PsychologistsSection />
        <PlansSection />
      </main>
      <Footer />
    </>
  )
}
