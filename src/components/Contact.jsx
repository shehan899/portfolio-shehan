import { memo } from 'react'
import ContactForm from './ContactForm'
import { ArrowUpRight, Mail, Phone, MapPin } from 'lucide-react'
import { personalInfo as info } from '../data/portfolioData'

function Contact() {
  return (
    <section id="contact">
      <div className="wrap chapter">
        <div>
          <span className="eyebrow">Contact</span>
          <h2>Let’s talk.</h2>
          <p>{info.availability}</p>
          <a href={'mailto:' + info.email}>
            <Mail />
            {info.email}
          </a>
          <a href={'tel:' + info.phone.replace(/\s/g, '')}>
            <Phone />
            {info.phone}
          </a>
          <p className="location">
            <MapPin />
            {info.location}
          </p>
          <div className="social">
            <a href={info.socialLinks.linkedin}>
              LinkedIn <ArrowUpRight />
            </a>
            <a href={info.socialLinks.github}>
              GitHub <ArrowUpRight />
            </a>
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  )
}

export default memo(Contact)
