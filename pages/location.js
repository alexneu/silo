import Image from "next/image";

const GOOGLE_MAPS_URL = "https://www.google.com/maps/search/?api=1&query=SILO+Brooklyn%2C+90+Scott+Ave%2C+Brooklyn%2C+NY";

export default function Location() {
    return (
        <>
            <title>SILO Brooklyn Location</title>
            <div className='absolute w-full text-left'>
                <div className='mt-40 mx-auto w-10/12 sm:w-9/12 lg:w-8/12'>
                    <div className='block relative mt-4 mb-4 text-xl text-center md:text-left'>
                        <p>We are located at <a href={GOOGLE_MAPS_URL} target="_blank" rel="noreferrer">90 Scott Ave, Brooklyn NY</a></p>
                        <br/>
                        <p>SUBWAY</p>
                        <p>L Train (Jefferson stop)</p>
                    </div>
                    <a className='block relative' href={GOOGLE_MAPS_URL} target="_blank" rel="noreferrer">
                        <Image src='/map.png' alt="Map of Venue Location: open in Google Maps" width={600} height={400} layout="responsive" objectFit="contain"/>
                    </a>
                </div>
            </div>
        </>
    );
}
