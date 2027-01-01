import {CustomFields,CustomSocialLinks} from './CustomFields.jsx'
import { memo } from 'react'
import ContactForm from './ContactForm'
import { ArrowUpRight, Mail, Phone, MapPin } from 'lucide-react'
import { usePortfolio } from '../data/portfolioContext.js'
import { internationalNumber } from '../data/contentModel.js'

function Contact() {
  const {personalInfo:info}=usePortfolio()
  const phone = internationalNumber(info.phone)
  const whatsapp = internationalNumber(info.whatsapp)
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
          {(phone || whatsapp) && (
            <div className="contact-actions">
              {phone && (
                <a href={'tel:' + phone}>
                  <Phone aria-hidden="true" />
                  Call me
                </a>
              )}
              {whatsapp && (
                <a className="whatsapp" href={'https://wa.me/' + whatsapp.slice(1)}
                  target="_blank" rel="noopener noreferrer">
                  <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                    <path fill="none" stroke="currentColor" strokeWidth="2"
                      d="M2 22l1.5-5.2a10 10 0 1 1 3.8 3.9Z" />
                    <path d="M8.5 6.5c-.5 0-.9.2-1.2.6a3.6 3.6 0 0 0-.9 2.5c0 1.6 1.6 3.7 3 5.1 1.7 1.7 4 2.8 5.6 2.9 1.2.1 2.7-.9 2.9-1.9l.1-.9c0-.2-.2-.3-.5-.5l-2.5-1.2c-.3-.1-.5-.1-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.6 8.6 0 0 1-3.4-3.1c-.2-.3-.1-.5.1-.7l.8-1c.2-.3.2-.5.1-.8l-.9-2.1c-.1-.3-.3-.4-.8-.4Z" />
                  </svg>
                  Chat on WhatsApp
                </a>
              )}
            </div>
          )}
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
          <CustomSocialLinks fields={info.socialLinks.customFields}/>
          </div>
          <CustomFields fields={info.customFields}/>
        </div>
        <ContactForm />
      </div>
    </section>
  )
}

export default memo(Contact)
