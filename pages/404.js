import Head from 'next/head'
import Image from 'next/image'
import Link from 'next/link'

export default function NotFound() {
    return (
        <div className='absolute w-full mt-40 px-8 text-center text-white'>
            <Head>
                <title>Page not found | SILO Brooklyn</title>
            </Head>
            <div className='mx-auto pb-8 w-28 lg:w-36'>
                <Image src='/mark_white.svg' alt='SILO' width={89.65} height={62} layout='responsive' />
            </div>
            <h1 className='text-2xl lg:text-3xl uppercase'>Page not found</h1>
            <p className='pt-4 text-sm md:text-lg'>Sorry, we couldn&apos;t find that page.</p>
            <div className='pt-6 text-sm md:text-lg hover:underline'>
                <Link href='/'>Back to the home page</Link>
            </div>
        </div>
    );
}
