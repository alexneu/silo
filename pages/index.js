import Head from 'next/head'
import Image from 'next/image'
import styles from '../styles/Home.module.css'
import EmailSignup from '../components/EmailSignup'
import Divider from '../components/Divider'
import Link from 'next/link'
import { EventComponent } from './events'

export default function Home({ events }) {
  return (
    <div className={styles.container}>
      <Head>
        <title>SILO Brooklyn</title>
        <meta name="description" content="SILO Brooklyn" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={ `${ styles.main } m-auto relative` }>
        <div className='relative'>
          <div className='m-auto pt-[90px] md:pt-24 w-11/12 sm:w-[520px] lg:w-[600px]'>
              <EmailSignup />
          </div>
          <Divider />
          <div className='text-center pt-8 m-auto sm:w-[620px] lg:w-[800px]'>
            <a target="_blank" rel="noreferrer" href="https://www.forthamilton.com/shop/p/silo-vodka-1l">
              <div className='text-sm lg:text-base xl:text-xl'>SILO VODKA: NOW AVAILABLE ONLINE</div>
              <div className='pt-2 m-auto w-7/12 sm:w-[260px] lg:w-[300px]'>
                <Image
                  src="/Silo%20Vodka%20with%20festive%20winter%20greenery.webp"
                  alt="SILO Vodka"
                  width={1086}
                  height={981}
                  layout="responsive"
                  sizes="(min-width: 1024px) 300px, (min-width: 640px) 260px, 60vw"
                />
              </div>
            </a>
          </div>
          <Divider className='mt-8' />
          <div className='text-center pt-8 m-auto sm:w-[620px] lg:w-[800px]'>
            <a className='inline-block text-sm lg:text-base xl:text-xl' target="_blank" rel="noreferrer" href="https://us14.campaign-archive.com/home/?u=d9dcc8b8380559a2218a1e426&id=9259d2343b">
              BEHIND THE BOOTH
            </a>
            <div className='text-white text-xs sm:text-base'>SILO&apos;S DANCE MUSIC NEWS & CULTURE NEWSLETTER</div>
        </div>
        <Divider className='mt-8' />
        <div className='mx-auto w-10/12 md:w-7/12'></div>
          <div className="flex flex-wrap sm:w-10/12 lg:w-7/12 mx-auto">
              { events.data.filter((event) => event.status !== 'cancelled').map((event) => <EventComponent key={event.id} event={event} whiteTitle />) }
          </div>
        </div>  
      </main>
    </div>
  )
}

export async function getServerSideProps() {
  const response = await fetch("https://events-api.dice.fm/v1/events?filter%5Bvenues%5D%5B%5D=Silo+Brooklyn", {
      headers: {
          "x-api-key": "nkvo0ySBVc1OdE6tLTHO35ZF35vioOQV2chuvMob"
      }
  });
  const events = await response.json();

  return {
      props: {
          events
      }
  }
}
