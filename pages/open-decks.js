import Head from 'next/head'
import { EventComponent } from './events'

// DICE bundle "SILO Open Decks": https://dice.fm/bundles/silo-open-decks-v7yv
const OPEN_DECKS_BUNDLE_ID = 6170;

export default function OpenDecks({ events, description }) {
    return (
        <div className='absolute mt-28 text-left text-white w-full lg:mt-40 lg:text-center'>
            <Head>
                <title>Open Decks | SILO Brooklyn</title>
            </Head>
            <div className='mx-auto px-8 sm:px-2 sm:w-10/12 lg:w-7/12 text-center'>
                <h1 className='text-2xl lg:text-3xl uppercase'>Open Decks</h1>
                { description && <p className='pt-2 text-sm md:text-lg'>{ description }</p> }
            </div>
            <div className="flex flex-wrap sm:w-10/12 lg:w-7/12 mx-auto pt-4">
                { events.length > 0
                    ? events.map((event) => <EventComponent key={event.id} event={event} />)
                    : <p className='w-full text-center py-8'>No upcoming Open Decks right now. Check back soon.</p>
                }
            </div>
        </div>
    );
}

export async function getServerSideProps() {
    const response = await fetch("https://events-api.dice.fm/v1/events?filter%5Bvenues%5D%5B%5D=Silo+Brooklyn&page%5Bsize%5D=100", {
        headers: {
            "x-api-key": "nkvo0ySBVc1OdE6tLTHO35ZF35vioOQV2chuvMob"
        }
    });
    const { data = [] } = await response.json();

    const inBundle = (event) => (event.bundles || []).some((bundle) => bundle.id === OPEN_DECKS_BUNDLE_ID);
    const events = data.filter((event) => inBundle(event) && event.status !== 'cancelled');

    const bundle = events.flatMap((event) => event.bundles).find((b) => b.id === OPEN_DECKS_BUNDLE_ID);

    return {
        props: {
            events,
            description: bundle?.description || null
        }
    }
}
