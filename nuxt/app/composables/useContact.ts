// Een venster voor de hele site; elk onderdeel kan het openen met een eigen bericht
export const useContact = () => {
  const open = useState('contact-open', () => false)
  const bericht = useState('contact-bericht', () => '')
  const vraag = (tekst = '') => { bericht.value = tekst; open.value = true }
  return { open, bericht, vraag }
}
