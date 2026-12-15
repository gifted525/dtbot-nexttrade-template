const loading_artwork_url =
    'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Neon%20Mustang%20GTD%20Loading%20Screen-djL3vDu6EEZOfadRDKQUv4MhuU1EwB.png';

export default function ChunkLoader({ message }: { message: string }) {
    return (
        <div className='app-root' role='status' aria-live='polite' aria-busy='true'>
            <img className='app-root__loading-art' src={loading_artwork_url} alt='' aria-hidden='true' />
            <span className='app-root__sr-only'>{message || 'Loading...'}</span>
        </div>
    );
}
