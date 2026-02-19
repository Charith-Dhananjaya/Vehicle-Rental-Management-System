import React from 'react'
import Navbar from '../../components/Navbar/Navbar'
import Hero from '../../components/Hero/Hero'
import HomeCars from '../../components/HomeCars/HomeCars'
import Testimonial from '../../components/Testimonial/Testimonial'
import Footer from '../../components/Footer/Footer'

const Home = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <HomeCars />
      <Testimonial />
      <Footer />
    </div>
  )
}

export default Home

