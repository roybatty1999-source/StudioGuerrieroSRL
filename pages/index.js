import { useState, useEffect, useRef } from 'react'
import { createClient } from '@supabase/supabase-js'
import Head from 'next/head'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseClient = createClient(supabaseUrl, supabaseKey)

const CPA_SECTIONS = [
  { min: 1, max: 3, title: 'AGRICOLTURA, SILVICOLTURA, PESCA E RELATIVI SERVIZI' },
  { min: 9, max: 9, title: "ATTIVITA' ESTRATTIVE E RELATIVI SERVIZI" },
  { min: 10, max: 33, title: 'MANIFATTURIERO E RELATIVI SERVIZI' },
  { min: 35, max: 35, title: 'ENERGIA ELETTRICA, GAS, VAPORE E ARIA CONDIZIONATA' },
  { min: 36, max: 39, title: "PRODUZIONE E DISTRIBUZIONE D'ACQUA; RETI FOGNARIE, SERVIZI DI TRATTAMENTO DEI RIFIUTI E DECONTAMINAZIONE" },
  { min: 41, max: 43, title: 'LAVORI DI COSTRUZIONE ED OPERE DI EDILIZIA CIVILE' },
  { min: 45, max: 47, title: "SERVIZI DI VENDITA ALL'INGROSSO E AL DETTAGLIO; SERVIZI DI RIPARAZIONE DI AUTOVEICOLI E MOTOCICLI" },
  { min: 49, max: 53, title: 'SERVIZI DI TRASPORTO E MAGAZZINAGGIO' },
  { min: 55, max: 56, title: 'SERVIZI DI ALLOGGIO E DI RISTORAZIONE' },
  { min: 58, max: 63, title: 'SERVIZI DI INFORMAZIONE E COMUNICAZIONE' },
  { min: 64, max: 66, title: 'SERVIZI FINANZIARI E ASSICURATIVI' },
  { min: 68, max: 68, title: 'SERVIZI IMMOBILIARI' },
  { min: 69, max: 75, title: 'SERVIZI PROFESSIONALI, SCIENTIFICI E TECNICI' },
  { min: 77, max: 82, title: 'SERVIZI AMMINISTRATIVI E DI SUPPORTO' },
  { min: 84, max: 84, title: 'SERVIZI DI PUBBLICA AMMINISTRAZIONE E DIFESA; SERVIZI DI ASSICURAZIONE SOCIALE OBBLIGATORIA' },
  { min: 85, max: 85, title: 'SERVIZI DI ISTRUZIONE' },
  { min: 86, max: 88, title: 'SERVIZI SANITARI E DI ASSISTENZA SOCIALE' },
  { min: 90, max: 93, title: "SERVIZI NEL CAMPO DELL'ARTE, DELLO SPETTACOLO E DEL TEMPO LIBERO" },
  { min: 94, max: 96, title: 'ALTRI SERVIZI' },
  { min: 97, max: 98, title: 'SERVIZI DI DATORE DI LAVORO SVOLTI DA FAMIGLIE E CONVIVENZE; PRODUZIONE DI BENI E SERVIZI PER USO PROPRIO DA PARTE DI FAMIGLIE E CONVIVENZE' },
  { min: 99, max: 99, title: 'SERVIZI FORNITI DA ORGANIZZAZIONI ED ORGANISMI EXTRATERRITORIALI' },
]

function getCpaSection(code) {
  const digits = String(code || '').replace(/\D/g, '')
  const division = parseInt(digits.slice(0, 2), 10)
  if (!Number.isNaN(division)) {
    const match = CPA_SECTIONS.find(s => division >= s.min && division <= s.max)
    if (match) return match.title
  }
  return 'ALTRE SEZIONI CPA / NON CLASSIFICATO'
}

export default function ServicesDashboard() {
  const [servicesList, setServicesList] = useState([])
  const [clientsList, setClientsList] = useState([])
  const [cpaDatabase, setCpaDatabase] = useState([])

  // Riga evidenziata tramite clic del mouse
  const [activeRowId, setActiveRowId] = useState(null)

  // Filtro globale per Descrizione (o parte di essa) nella schermata principale
  const [mainDescriptionFilter, setMainDescriptionFilter] = useState('')

  // Popup di estrazione per porzione di descrizione su TUTTI i servizi nel DB
  const [isDescriptionModalOpen, setIsDescriptionModalOpen] = useState(false)
  const [descriptionSearchQuery, setDescriptionSearchQuery] = useState('')

  // Popup elenco univoco Codici CPA + Descrizione dai servizi
  const [isCpaSummaryModalOpen, setIsCpaSummaryModalOpen] = useState(false)
  const [cpaSummaryScope, setCpaSummaryScope] = useState('FILTERED') // 'FILTERED' | 'ALL'
  const [cpaSummarySearch, setCpaSummarySearch] = useState('')
  const [copiedCpaSummary, setCopiedCpaSummary] = useState(false)

  // Filtro per Cliente selezionato ('ALL' oppure l'ID del cliente)
  const [selectedClientId, setSelectedClientId] = useState('ALL')
  const [showClientMenu, setShowClientMenu] = useState(false)
  const [clientFilterSearch, setClientFilterSearch] = useState('')
  const clientMenuRef = useRef(null)

  // Stato per la nota univoca del cliente selezionato e messaggio di salvataggio
  const [clientNote, setClientNote] = useState('')
  const [isSavingNote, setIsSavingNote] = useState(false)
  const [noteSavedMessage, setNoteSavedMessage] = useState(false)

  // Stati per la visibilità delle tabelle (a scomparsa)
  const [salesVisible, setSalesVisible] = useState(true)
  const [purchaseVisible, setPurchaseVisible] = useState(true)

  // Filtro per Codice CPA Globale ("Ricerca")
  const [selectedCpaFilter, setSelectedCpaFilter] = useState('ALL')
  const [showCpaSearchMenu, setShowCpaSearchMenu] = useState(false)
  const [cpaMenuSearchQuery, setCpaMenuSearchQuery] = useState('')
  const cpaSearchMenuRef = useRef(null)

  // Stati Modale Inserimento/Modifica Servizio
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)
  const [currentServiceId, setCurrentServiceId] = useState(null)

  // Campi del form Servizio
  const [clientId, setClientId] = useState('')
  const [thirdPartyName, setThirdPartyName] = useState('')
  const [isVendor, setIsVendor] = useState(false)
  const [serviceDescription, setServiceDescription] = useState('')
  const [cpaCode, setCpaCode] = useState('')
  const [delivery, setDelivery] = useState('I')
  const [collectionType, setCollectionType] = useState('R')

  // Stato per il Dropdown CPA nel form Servizi
  const [cpaSearchQuery, setCpaSearchQuery] = useState('')
  const [showCpaDropdown, setShowCpaDropdown] = useState(false)
  const cpaRef = useRef(null)

  // Stato per l'Autocomplete del Cliente nel form Servizi
  const [formClientSearch, setFormClientSearch] = useState('')
  const [showFormClientDropdown, setShowFormClientDropdown] = useState(false)
  const formClientRef = useRef(null)

  useEffect(() => {
    loadClients()
    loadServices()
    loadCpaCodes()

    function handleClickOutside(event) {
      if (cpaRef.current && !cpaRef.current.contains(event.target)) {
        setShowCpaDropdown(false)
      }
      if (formClientRef.current && !formClientRef.current.contains(event.target)) {
        setShowFormClientDropdown(false)
      }
      if (clientMenuRef.current && !clientMenuRef.current.contains(event.target)) {
        setShowClientMenu(false)
      }
      if (cpaSearchMenuRef.current && !cpaSearchMenuRef.current.contains(event.target)) {
        setShowCpaSearchMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Carica le note quando cambia il cliente selezionato
  useEffect(() => {
    setNoteSavedMessage(false)
    if (selectedClientId === 'ALL') {
      setClientNote('')
    } else {
      const currentClient = clientsList.find(c => c.id === selectedClientId)
      setClientNote(currentClient?.note || '')
    }
  }, [selectedClientId, clientsList])

  async function loadClients() {
    const { data, error } = await supabaseClient
      .from('clients')
      .select('id, name, note')
      .order('name', { ascending: true })
    if (!error && data) {
      setClientsList(data)
      if (selectedClientId && selectedClientId !== 'ALL') {
        const currentClient = data.find(c => c.id === selectedClientId)
        if (currentClient) setClientNote(currentClient.note || '')
      }
    }
  }

  async function loadServices() {
    const { data, error } = await supabaseClient
      .from('services')
      .select('id, clientid, thirdpartyname, isvendor, servicedescription, cpacode, delivery, collectiontype, clients(name)')
      .order('created_at', { ascending: false })

    if (!error && data) {
      setServicesList(data)
    }
  }

  async function loadCpaCodes() {
    const { data, error } = await supabaseClient
      .from('cpacodes')
      .select('code, description')
      .order('code', { ascending: true })
      .range(0, 4999)

    if (!error && data) {
      setCpaDatabase(data)
    }
  }

  function handleToggleActiveRow(serviceId) {
    setActiveRowId(prev => (prev === serviceId ? null : serviceId))
  }

  async function handleSaveClientNote() {
    if (selectedClientId === 'ALL') return

    setIsSavingNote(true)
    setNoteSavedMessage(false)

    const { error } = await supabaseClient
      .from('clients')
      .update({ note: clientNote && clientNote.trim() !== '' ? clientNote : null })
      .eq('id', selectedClientId)

    setIsSavingNote(false)

    if (error) {
      alert('Errore durante il salvataggio della nota: ' + error.message)
    } else {
      setNoteSavedMessage(true)
      loadClients()
      setTimeout(() => setNoteSavedMessage(false), 3000)
    }
  }

  function openInsertModal() {
    setIsEditMode(false)
    setCurrentServiceId(null)
    setClientId('')
    setFormClientSearch('')
    setShowFormClientDropdown(false)
    setThirdPartyName('')
    setIsVendor(false)
    setServiceDescription('')
    setCpaCode('')
    setCpaSearchQuery('')
    setShowCpaDropdown(false)
    setDelivery('I')
    setCollectionType('A')
    setIsModalOpen(true)
  }

  function openEditModal(service) {
    setActiveRowId(service.id)
    setIsEditMode(true)
    setCurrentServiceId(service.id)
    setClientId(service.clientid)

    const matchedClient = clientsList.find(c => c.id === service.clientid)
    setFormClientSearch(matchedClient ? matchedClient.name : '')
    setShowFormClientDropdown(false)

    setThirdPartyName(service.thirdpartyname || '')
    setIsVendor(service.isvendor)
    setServiceDescription(service.servicedescription)
    setCpaCode(service.cpacode)
    setCpaSearchQuery(service.cpacode)
    setShowCpaDropdown(false)
    setDelivery(service.delivery)
    setCollectionType(service.collectiontype)
    setIsModalOpen(true)
  }

  function handleSelectCpaItem(item) {
    setCpaCode(item.code)
    setCpaSearchQuery(item.code)
    setShowCpaDropdown(false)
    setServiceDescription(item.description)
  }

  async function handleSaveService(e) {
    e.preventDefault()

    if (!clientId) {
      alert("Seleziona un cliente valido dall'elenco dei suggerimenti.")
      return
    }

    const payload = {
      clientid: clientId,
      thirdpartyname: thirdPartyName.trim(),
      isvendor: isVendor,
      servicedescription: serviceDescription.trim(),
      cpacode: cpaCode.trim(),
      delivery,
      collectiontype: collectionType
    }

    if (isEditMode) {
      const { error } = await supabaseClient
        .from('services')
        .update(payload)
        .eq('id', currentServiceId)

      if (error) {
        alert("Errore durante l'aggiornamento: " + error.message)
        return
      }
    } else {
      const { error } = await supabaseClient
        .from('services')
        .insert([payload])

      if (error) {
        alert("Errore durante l'inserimento: " + error.message)
        return
      }
    }

    setIsModalOpen(false)
    loadServices()
  }

  const filteredCpaList = cpaDatabase.filter(item =>
    item.code.toLowerCase().includes(cpaSearchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(cpaSearchQuery.toLowerCase())
  )

  const filteredCpaSearchMenu = cpaDatabase.filter(item =>
    item.code.toLowerCase().includes(cpaMenuSearchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(cpaMenuSearchQuery.toLowerCase())
  )

  const filteredClientsList = clientsList.filter(client =>
    client.name.toLowerCase().includes(clientFilterSearch.toLowerCase())
  )

  const filteredFormClientsList = clientsList.filter(client =>
    client.name.toLowerCase().includes(formClientSearch.toLowerCase())
  )

  // --- ESTRAZIONE GLOBALE PER PARTE DI DESCRIZIONE (POPUP) ---
  const trimmedDescSearch = descriptionSearchQuery.trim().toLowerCase()

  const extractedServices = trimmedDescSearch.length > 0
    ? [...servicesList]
        .filter(s => (s.servicedescription || '').toLowerCase().includes(trimmedDescSearch))
        .sort((a, b) =>
          (a.thirdpartyname || '').localeCompare(b.thirdpartyname || '', undefined, { sensitivity: 'base' })
        )
    : [...servicesList].sort((a, b) =>
        (a.thirdpartyname || '').localeCompare(b.thirdpartyname || '', undefined, { sensitivity: 'base' })
      )

  // --- FILTRAGGIO GLOBALE SERVIZI ---
  let displayedServices = selectedClientId === 'ALL'
    ? servicesList
    : servicesList.filter(s => s.clientid === selectedClientId)

  if (selectedCpaFilter !== 'ALL') {
    displayedServices = displayedServices.filter(s => s.cpacode === selectedCpaFilter)
  }

  const trimmedMainDescFilter = mainDescriptionFilter.trim().toLowerCase()
  if (trimmedMainDescFilter.length > 0) {
    displayedServices = displayedServices.filter(s =>
      (s.servicedescription || '').toLowerCase().includes(trimmedMainDescFilter)
    )
  }

  // --- ELENCO UNIVOCO CODICI CPA + DESCRIZIONE SUDDIVISO PER PARAGRAFI CPA 2008 ---
  const cpaCatalogMap = new Map(
    cpaDatabase.map(item => [item.code.trim(), item.description])
  )

  const sourceServicesForCpa = cpaSummaryScope === 'ALL' ? servicesList : displayedServices
  const cpaSummaryMap = new Map()

  for (const service of sourceServicesForCpa) {
    const code = (service.cpacode || '').trim()
    if (!code || cpaSummaryMap.has(code)) continue

    cpaSummaryMap.set(code, {
      code,
      description: cpaCatalogMap.get(code) || service.servicedescription || '-',
      section: getCpaSection(code)
    })
  }

  const trimmedCpaSummarySearch = cpaSummarySearch.trim().toLowerCase()
  const filteredCpaSummaryItems = [...cpaSummaryMap.values()]
    .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true, sensitivity: 'base' }))
    .filter(item =>
      !trimmedCpaSummarySearch ||
      item.code.toLowerCase().includes(trimmedCpaSummarySearch) ||
      item.description.toLowerCase().includes(trimmedCpaSummarySearch) ||
      item.section.toLowerCase().includes(trimmedCpaSummarySearch)
    )

  const cpaGroupedSections = CPA_SECTIONS
    .map(sec => ({
      title: sec.title,
      items: filteredCpaSummaryItems.filter(item => item.section === sec.title)
    }))
    .filter(group => group.items.length > 0)

  const unclassifiedItems = filteredCpaSummaryItems.filter(
    item => !CPA_SECTIONS.some(sec => sec.title === item.section)
  )
  if (unclassifiedItems.length > 0) {
    cpaGroupedSections.push({
      title: 'ALTRE SEZIONI CPA / NON CLASSIFICATO',
      items: unclassifiedItems
    })
  }

  async function handleCopyCpaSummary() {
    const lines = []
    for (const group of cpaGroupedSections) {
      lines.push(`=== ${group.title} ===`)
      for (const item of group.items) {
        lines.push(`${item.code}\t${item.description}`)
      }
    }

    if (lines.length === 0) return
    await navigator.clipboard.writeText(lines.join('\n'))
    setCopiedCpaSummary(true)
    setTimeout(() => setCopiedCpaSummary(false), 2000)
  }

  const sortedServices = [...displayedServices].sort((a, b) =>
    (a.thirdpartyname || '').localeCompare(b.thirdpartyname || '', undefined, { sensitivity: 'base' })
  )

  const salesServices = sortedServices.filter(s => !s.isvendor)
  const purchaseServices = sortedServices.filter(s => s.isvendor)

  const currentSelectedClientName = selectedClientId === 'ALL'
    ? 'Tutti i Clienti'
    : clientsList.find(c => c.id === selectedClientId)?.name || 'Cliente'

  const currentSelectedCpaName = selectedCpaFilter === 'ALL'
    ? 'Tutti i Codici'
    : selectedCpaFilter

  return (
    <>
      <Head>
        <title>Gestione Servizi - Studio Guerriero S.R.L.</title>
        <script src="https://cdn.tailwindcss.com"></script>
      </Head>

      <div className="min-h-screen bg-slate-100 text-slate-800 font-sans p-3 sm:p-5">
        <div className="max-w-[98%] mx-auto space-y-4">

          {/* CONTENITORE FISSO IN ALTO (STICKY) */}
          <div className="sticky top-0 z-40 bg-slate-100 pt-1 pb-2 space-y-3">

            {/* Header Principale in stile Toolbar Excel */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-3 rounded border border-slate-300 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-700 text-white font-bold px-2.5 py-1 rounded text-sm tracking-wider font-mono">EXCEL</div>
                <div>
                  <h1 className="text-xl font-bold text-slate-900 leading-tight">Gestione Servizi</h1>
                  <p className="text-slate-500 text-xs">
                    Filtri attivi: <span className="font-semibold text-slate-700">{currentSelectedClientName}</span> | CPA: <span className="font-semibold text-slate-700">{currentSelectedCpaName}</span>
                    {trimmedMainDescFilter.length > 0 && (
                      <>
                        {' '}| Descrizione: <span className="font-semibold text-slate-700">&ldquo;{mainDescriptionFilter.trim()}&rdquo;</span>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">

                {/* Campo di ricerca diretta per Descrizione o parte di essa */}
                <div className="relative flex items-center">
                  <input
                    type="text"
                    className="w-48 sm:w-56 bg-slate-50 focus:bg-white border border-slate-300 focus:border-emerald-600 rounded px-2.5 py-1.5 pr-6 text-xs text-slate-800 outline-none shadow-xs"
                    placeholder="Cerca descrizione..."
                    value={mainDescriptionFilter}
                    onChange={(e) => setMainDescriptionFilter(e.target.value)}
                  />
                  {mainDescriptionFilter && (
                    <button
                      type="button"
                      onClick={() => setMainDescriptionFilter('')}
                      className="absolute right-1.5 text-slate-400 hover:text-slate-700 text-xs px-0.5"
                      title="Pulisci ricerca descrizione"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Pulsante Elenco CPA + Descrizione */}
                <button
                  type="button"
                  onClick={() => {
                    setCopiedCpaSummary(false)
                    setIsCpaSummaryModalOpen(true)
                  }}
                  className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded border border-emerald-300 text-xs font-semibold shadow-xs transition-colors"
                >
                  <span>📋 Elenco CPA</span>
                </button>

                {/* Pulsante Popup Ricerca / Estrazione Descrizioni */}
                <button
                  type="button"
                  onClick={() => setIsDescriptionModalOpen(true)}
                  className="flex items-center gap-1.5 bg-sky-50 hover:bg-sky-100 text-sky-800 px-3 py-1.5 rounded border border-sky-300 text-xs font-semibold shadow-xs transition-colors"
                >
                  <span>🔍 Descrizione</span>
                </button>

                {/* Menu a Scomparsa "Cliente" */}
                <div className="relative" ref={clientMenuRef}>
                  <button
                    onClick={() => setShowClientMenu(!showClientMenu)}
                    className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3 py-1.5 rounded border border-slate-300 text-xs font-medium shadow-xs"
                  >
                    <span>👤 Cliente:</span>
                    <span className="font-bold">{selectedClientId === 'ALL' ? 'Tutti ▾' : `${currentSelectedClientName} ▾`}</span>
                  </button>

                  {showClientMenu && (
                    <div className="absolute right-0 mt-1 w-72 bg-white border border-slate-300 rounded shadow-lg p-2 z-50 space-y-2">
                      <button
                        onClick={() => { setSelectedClientId('ALL'); setShowClientMenu(false); setClientFilterSearch(''); }}
                        className="w-full text-left px-2 py-1 text-xs text-emerald-700 font-bold hover:bg-emerald-50 rounded border border-emerald-200 text-center"
                      >
                        Mostra Tutti i Clienti
                      </button>

                      <input
                        type="text"
                        className="w-full bg-white border border-slate-300 rounded p-1.5 text-slate-800 text-xs outline-none focus:border-emerald-600"
                        placeholder="Cerca cliente..."
                        value={clientFilterSearch}
                        onChange={(e) => setClientFilterSearch(e.target.value)}
                      />

                      <div className="max-h-52 overflow-y-auto divide-y divide-slate-100">
                        {filteredClientsList.map(client => (
                          <div
                            key={client.id}
                            onClick={() => { setSelectedClientId(client.id); setShowClientMenu(false); setClientFilterSearch(''); }}
                            className="p-1.5 hover:bg-slate-100 cursor-pointer text-xs text-slate-700 truncate"
                            title={client.name}
                          >
                            {client.name}
                          </div>
                        ))}
                        {filteredClientsList.length === 0 && (
                          <div className="p-2 text-xs text-slate-400 italic text-center">Nessun cliente trovato.</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Menu a Scomparsa "Ricerca" CPA */}
                <div className="relative" ref={cpaSearchMenuRef}>
                  <button
                    onClick={() => setShowCpaSearchMenu(!showCpaSearchMenu)}
                    className="flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3 py-1.5 rounded border border-slate-300 text-xs font-medium shadow-xs"
                  >
                    <span>🔍 CPA:</span>
                    <span className="font-bold">{selectedCpaFilter === 'ALL' ? 'Tutti ▾' : `${selectedCpaFilter} ▾`}</span>
                  </button>

                  {showCpaSearchMenu && (
                    <div className="absolute right-0 mt-1 w-80 bg-white border border-slate-300 rounded shadow-lg p-2 z-50 space-y-2">
                      <button
                        onClick={() => { setSelectedCpaFilter('ALL'); setShowCpaSearchMenu(false); }}
                        className="w-full text-left px-2 py-1 text-xs text-emerald-700 font-bold hover:bg-emerald-50 rounded border border-emerald-200 text-center"
                      >
                        Mostra Tutti i Codici CPA
                      </button>

                      <input
                        type="text"
                        className="w-full bg-white border border-slate-300 rounded p-1.5 text-slate-800 text-xs outline-none focus:border-emerald-600 font-mono"
                        placeholder="Cerca codice o descrizione..."
                        value={cpaMenuSearchQuery}
                        onChange={(e) => setCpaMenuSearchQuery(e.target.value)}
                      />

                      <div className="max-h-56 overflow-y-auto divide-y divide-slate-100">
                        {filteredCpaSearchMenu.map(item => (
                          <div
                            key={item.code}
                            onClick={() => { setSelectedCpaFilter(item.code); setShowCpaSearchMenu(false); }}
                            className="p-1.5 hover:bg-slate-100 cursor-pointer text-xs"
                          >
                            <span className="font-bold text-emerald-700 font-mono mr-2">{item.code}</span>
                            <span className="text-slate-600 line-clamp-1">{item.description}</span>
                          </div>
                        ))}
                        {filteredCpaSearchMenu.length === 0 && (
                          <div className="p-2 text-xs text-slate-400 italic text-center">Nessun codice trovato.</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  onClick={openInsertModal}
                  className="flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 rounded font-semibold text-xs shadow-xs transition-colors"
                >
                  + Inserisci Servizio
                </button>
              </div>
            </div>

            {/* Campo Note Cliente a tutta larghezza (visibile se è selezionato un cliente specifico) */}
            {selectedClientId !== 'ALL' && (
              <div className="bg-white p-3.5 rounded border border-slate-300 shadow-md space-y-2">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide">
                    📝 Note per il cliente: <span className="text-emerald-800">{currentSelectedClientName}</span>
                  </label>
                  {noteSavedMessage && (
                    <span className="text-xs text-emerald-600 font-medium">
                      ✓ Nota salvata con successo!
                    </span>
                  )}
                </div>

                <textarea
                  rows={5}
                  className="w-full bg-slate-50 border border-slate-300 rounded p-3 text-slate-800 text-xs focus:bg-white focus:border-emerald-600 outline-none"
                  placeholder="Inserisci note univoche associate a questo cliente..."
                  value={clientNote}
                  onChange={(e) => setClientNote(e.target.value)}
                />

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveClientNote}
                    disabled={isSavingNote}
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold px-4 py-1.5 rounded text-xs shadow-xs transition-colors disabled:opacity-50"
                  >
                    {isSavingNote ? 'Salvataggio in corso...' : '💾 Salva Nota'}
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* SEZIONE VENDITE */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-2">
                <span>🟢 TABELLA VENDITE</span>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded border border-emerald-300 normal-case font-normal">
                  Fornitore: Cliente
                </span>
              </h2>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 font-mono">Righe: {salesServices.length}</span>
                <button
                  onClick={() => setSalesVisible(!salesVisible)}
                  className="text-xs bg-white hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded border border-slate-300 shadow-xs transition-colors font-medium"
                >
                  {salesVisible ? 'Nascondi ▴' : 'Mostra ▾'}
                </button>
              </div>
            </div>

            {salesVisible && (
              <div className="bg-white border border-slate-300 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse font-sans text-xs">
                    <thead>
                      <tr className="bg-slate-200 border-b border-slate-300 text-slate-700 font-semibold uppercase tracking-wider">
                        <th className="py-1.5 px-3 border-r border-slate-300 w-1/6">Cliente</th>
                        <th className="py-1.5 px-3 border-r border-slate-300 w-1/6">Cliente / Fornitore</th>
                        <th className="py-1.5 px-3 border-r border-slate-300">Descrizione Servizio</th>
                        <th className="py-1.5 px-3 border-r border-slate-300 w-28 text-center">Codice CPA</th>
                        <th className="py-1.5 px-3 border-r border-slate-300 w-24 text-center">Erogazione</th>
                        <th className="py-1.5 px-3 border-r border-slate-300 w-24 text-center">Incasso</th>
                        <th className="py-1.5 px-3 text-center w-20">Azione</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {salesServices.map((item, idx) => {
                        const isSelected = activeRowId === item.id
                        return (
                          <tr
                            key={item.id}
                            onClick={() => handleToggleActiveRow(item.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-amber-100 ring-1 ring-inset ring-amber-400 border-l-4 border-l-amber-600 font-medium'
                                : `${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} hover:bg-emerald-50/50`
                            }`}
                          >
                            <td className="py-1.5 px-3 border-r border-slate-200 font-medium text-slate-900 truncate">
                              {item.clients?.name || 'Sconosciuto'}
                            </td>
                            <td className="py-1.5 px-3 border-r border-slate-200 text-slate-700 font-semibold">
                              {item.thirdpartyname || '-'}
                            </td>
                            <td className="py-1.5 px-3 border-r border-slate-200 text-slate-600 truncate max-w-md" title={item.servicedescription}>
                              {item.servicedescription}
                            </td>
                            <td className="py-1.5 px-3 border-r border-slate-200 text-center font-mono font-bold text-slate-800">
                              {item.cpacode}
                            </td>
                            <td className="py-1.5 px-3 border-r border-slate-200 text-center font-semibold text-slate-700">
                              {item.delivery}
                            </td>
                            <td className="py-1.5 px-3 border-r border-slate-200 text-center font-semibold text-slate-700">
                              {item.collectiontype}
                            </td>
                            <td className="py-1 px-2 text-center">
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); openEditModal(item) }}
                                className="bg-slate-100 hover:bg-amber-100 text-amber-800 hover:text-amber-900 px-2 py-0.5 rounded border border-amber-300 text-[11px] font-medium transition-colors"
                              >
                                Modifica
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                      {salesServices.length === 0 && (
                        <tr>
                          <td colSpan="7" className="py-4 text-center text-slate-400 italic">
                            Nessun record disponibile per i filtri selezionati.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* SEZIONE ACQUISTI */}
          <div className="space-y-1.5 pt-2">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-2">
                <span>🟠 TABELLA ACQUISTI</span>
                <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded border border-amber-300 normal-case font-normal">
                  Acquirente: Cliente
                </span>
              </h2>
              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 font-mono">Righe: {purchaseServices.length}</span>
                <button
                  onClick={() => setPurchaseVisible(!purchaseVisible)}
                  className="text-xs bg-white hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded border border-slate-300 shadow-xs transition-colors font-medium"
                >
                  {purchaseVisible ? 'Nascondi ▴' : 'Mostra ▾'}
                </button>
              </div>
            </div>

            {purchaseVisible && (
              <div className="bg-white border border-slate-300 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse font-sans text-xs">
                    <thead>
                      <tr className="bg-slate-200 border-b border-slate-300 text-slate-700 font-semibold uppercase tracking-wider">
                        <th className="py-1.5 px-3 border-r border-slate-300 w-1/6">Cliente</th>
                        <th className="py-1.5 px-3 border-r border-slate-300 w-1/6">Cliente / Fornitore</th>
                        <th className="py-1.5 px-3 border-r border-slate-300">Descrizione Servizio</th>
                        <th className="py-1.5 px-3 border-r border-slate-300 w-28 text-center">Codice CPA</th>
                        <th className="py-1.5 px-3 border-r border-slate-300 w-24 text-center">Erogazione</th>
                        <th className="py-1.5 px-3 border-r border-slate-300 w-24 text-center">Incasso</th>
                        <th className="py-1.5 px-3 text-center w-20">Azione</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {purchaseServices.map((item, idx) => {
                        const isSelected = activeRowId === item.id
                        return (
                          <tr
                            key={item.id}
                            onClick={() => handleToggleActiveRow(item.id)}
                            className={`cursor-pointer transition-colors ${
                              isSelected
                                ? 'bg-amber-100 ring-1 ring-inset ring-amber-400 border-l-4 border-l-amber-600 font-medium'
                                : `${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} hover:bg-amber-50/50`
                            }`}
                          >
                            <td className="py-1.5 px-3 border-r border-slate-200 font-medium text-slate-900 truncate">
                              {item.clients?.name || 'Sconosciuto'}
                            </td>
                            <td className="py-1.5 px-3 border-r border-slate-200 text-slate-700 font-semibold">
                              {item.thirdpartyname || '-'}
                            </td>
                            <td className="py-1.5 px-3 border-r border-slate-200 text-slate-600 truncate max-w-md" title={item.servicedescription}>
                              {item.servicedescription}
                            </td>
                            <td className="py-1.5 px-3 border-r border-slate-200 text-center font-mono font-bold text-slate-800">
                              {item.cpacode}
                            </td>
                            <td className="py-1.5 px-3 border-r border-slate-200 text-center font-semibold text-slate-700">
                              {item.delivery}
                            </td>
                            <td className="py-1.5 px-3 border-r border-slate-200 text-center font-semibold text-slate-700">
                              {item.collectiontype}
                            </td>
                            <td className="py-1 px-2 text-center">
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); openEditModal(item) }}
                                className="bg-slate-100 hover:bg-amber-100 text-amber-800 hover:text-amber-900 px-2 py-0.5 rounded border border-amber-300 text-[11px] font-medium transition-colors"
                              >
                                Modifica
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                      {purchaseServices.length === 0 && (
                        <tr>
                          <td colSpan="7" className="py-4 text-center text-slate-400 italic">
                            Nessun record disponibile per i filtri selezionati.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* POPUP ELENCO CODICI CPA + DESCRIZIONE SUDDIVISO PER PARAGRAFI CPA 2008 */}
        {isCpaSummaryModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 z-50">
            <div className="bg-white border border-slate-400 rounded shadow-2xl max-w-4xl w-full max-h-[85vh] flex flex-col space-y-3 p-5">

              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                    📋 Codici CPA e Descrizioni
                  </h2>
                  <span className="text-xs text-slate-500 font-mono">
                    Codici: {filteredCpaSummaryItems.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCpaSummaryModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 text-sm px-2 py-0.5 rounded"
                >
                  ✕
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setCpaSummaryScope('FILTERED')}
                    className={`px-3 py-1.5 rounded border font-medium ${
                      cpaSummaryScope === 'FILTERED'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    Servizi filtrati ({currentSelectedClientName})
                  </button>
                  <button
                    type="button"
                    onClick={() => setCpaSummaryScope('ALL')}
                    className={`px-3 py-1.5 rounded border font-medium ${
                      cpaSummaryScope === 'ALL'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    Tutti i servizi
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCpaSummary}
                  className="px-3 py-1.5 rounded border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium"
                >
                  {copiedCpaSummary ? '✓ Copiato' : 'Copia elenco'}
                </button>
              </div>

              <input
                type="text"
                autoFocus
                className="w-full bg-slate-50 focus:bg-white border border-slate-300 focus:border-emerald-600 rounded px-3 py-2 text-xs text-slate-800 outline-none"
                placeholder="Filtra per codice CPA, descrizione o paragrafo..."
                value={cpaSummarySearch}
                onChange={(e) => setCpaSummarySearch(e.target.value)}
              />

              <div className="border border-slate-300 overflow-auto flex-1">
                <table className="w-full text-left border-collapse font-sans text-xs">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-slate-200 border-b border-slate-300 text-slate-700 font-semibold uppercase tracking-wider">
                      <th className="py-1.5 px-3 border-r border-slate-300 w-36 text-center">Codice CPA</th>
                      <th className="py-1.5 px-3">Descrizione</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {cpaGroupedSections.map(group => (
                      <>
                        <tr key={`sec-${group.title}`} className="bg-emerald-50 border-y border-emerald-200">
                          <td colSpan="2" className="py-1.5 px-3 font-bold text-[11px] text-emerald-900 uppercase tracking-wide">
                            {group.title}
                          </td>
                        </tr>
                        {group.items.map((item, idx) => (
                          <tr
                            key={item.code}
                            onClick={() => {
                              setSelectedCpaFilter(item.code)
                              setIsCpaSummaryModalOpen(false)
                            }}
                            className={`cursor-pointer ${
                              idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'
                            } hover:bg-emerald-50/70`}
                            title="Clicca per filtrare la dashboard su questo codice CPA"
                          >
                            <td className="py-1.5 px-3 border-r border-slate-200 text-center font-mono font-bold text-emerald-800">
                              {item.code}
                            </td>
                            <td className="py-1.5 px-3 text-slate-700">
                              {item.description}
                            </td>
                          </tr>
                        ))}
                      </>
                    ))}
                    {cpaGroupedSections.length === 0 && (
                      <tr>
                        <td colSpan="2" className="py-6 text-center text-slate-400 italic">
                          Nessun codice CPA trovato nei servizi selezionati.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsCpaSummaryModalOpen(false)}
                  className="px-4 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-medium"
                >
                  Chiudi
                </button>
              </div>

            </div>
          </div>
        )}

        {/* POPUP ESTRAZIONE DESCRIZIONI (SU TUTTO IL DB) */}
        {isDescriptionModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 z-50">
            <div className="bg-white border border-slate-400 rounded shadow-2xl max-w-6xl w-full max-h-[88vh] flex flex-col space-y-3 p-5">

              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                    🔍 Estrazione Descrizioni (Tutto il Database)
                  </h2>
                  <span className="text-xs text-slate-500 font-mono">
                    Righe: {extractedServices.length}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDescriptionModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 text-sm px-2 py-0.5 rounded"
                >
                  ✕
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  autoFocus
                  className="w-full bg-slate-50 focus:bg-white border border-slate-300 focus:border-sky-600 rounded px-3 py-2 text-xs text-slate-800 outline-none"
                  placeholder="Digita parte di descrizione per estrarre da tutto il database..."
                  value={descriptionSearchQuery}
                  onChange={(e) => setDescriptionSearchQuery(e.target.value)}
                />
                {descriptionSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setDescriptionSearchQuery('')}
                    className="px-3 py-2 rounded border border-slate-300 text-slate-600 hover:bg-slate-100 text-xs font-medium shrink-0"
                  >
                    Pulisci
                  </button>
                )}
              </div>

              <div className="border border-slate-300 overflow-auto flex-1">
                <table className="w-full text-left border-collapse font-sans text-xs">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-slate-200 border-b border-slate-300 text-slate-700 font-semibold uppercase tracking-wider">
                      <th className="py-1.5 px-3 border-r border-slate-300 w-24 text-center">Tipo</th>
                      <th className="py-1.5 px-3 border-r border-slate-300 w-1/6">Cliente</th>
                      <th className="py-1.5 px-3 border-r border-slate-300 w-1/6">Cliente / Fornitore</th>
                      <th className="py-1.5 px-3 border-r border-slate-300">Descrizione Servizio</th>
                      <th className="py-1.5 px-3 border-r border-slate-300 w-28 text-center">Codice CPA</th>
                      <th className="py-1.5 px-3 border-r border-slate-300 w-24 text-center">Erogazione</th>
                      <th className="py-1.5 px-3 border-r border-slate-300 w-24 text-center">Incasso</th>
                      <th className="py-1.5 px-3 text-center w-20">Azione</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {extractedServices.map((item, idx) => {
                      const isSelected = activeRowId === item.id
                      return (
                        <tr
                          key={item.id}
                          onClick={() => handleToggleActiveRow(item.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-amber-100 ring-1 ring-inset ring-amber-400 border-l-4 border-l-amber-600 font-medium'
                              : `${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} hover:bg-sky-50/60`
                          }`}
                        >
                          <td className="py-1.5 px-3 border-r border-slate-200 text-center font-semibold">
                            {item.isvendor ? (
                              <span className="bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded text-[10px] border border-amber-300">
                                Acquisto
                              </span>
                            ) : (
                              <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded text-[10px] border border-emerald-300">
                                Vendita
                              </span>
                            )}
                          </td>
                          <td className="py-1.5 px-3 border-r border-slate-200 font-medium text-slate-900 truncate">
                            {item.clients?.name || 'Sconosciuto'}
                          </td>
                          <td className="py-1.5 px-3 border-r border-slate-200 text-slate-700 font-semibold">
                            {item.thirdpartyname || '-'}
                          </td>
                          <td className="py-1.5 px-3 border-r border-slate-200 text-slate-700">
                            {item.servicedescription}
                          </td>
                          <td className="py-1.5 px-3 border-r border-slate-200 text-center font-mono font-bold text-slate-800">
                            {item.cpacode}
                          </td>
                          <td className="py-1.5 px-3 border-r border-slate-200 text-center font-semibold text-slate-700">
                            {item.delivery}
                          </td>
                          <td className="py-1.5 px-3 border-r border-slate-200 text-center font-semibold text-slate-700">
                            {item.collectiontype}
                          </td>
                          <td className="py-1 px-2 text-center">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setIsDescriptionModalOpen(false)
                                openEditModal(item)
                              }}
                              className="bg-slate-100 hover:bg-amber-100 text-amber-800 hover:text-amber-900 px-2 py-0.5 rounded border border-amber-300 text-[11px] font-medium transition-colors"
                            >
                              Modifica
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                    {extractedServices.length === 0 && (
                      <tr>
                        <td colSpan="8" className="py-6 text-center text-slate-400 italic">
                          Nessun servizio trovato con questa porzione di descrizione in tutto il database.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsDescriptionModalOpen(false)}
                  className="px-4 py-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-medium"
                >
                  Chiudi
                </button>
              </div>

            </div>
          </div>
        )}

        {/* Modal Form Inserimento/Modifica Servizio Stile Dialog Excel */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 z-50 overflow-y-auto">
            <div className="bg-white border border-slate-400 rounded shadow-2xl max-w-lg w-full space-y-4 p-5">

              <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wide">
                  {isEditMode ? '✏️ Modifica Scheda Servizio' : '➕ Nuova Scheda Servizio'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700 text-sm">✕</button>
              </div>

              <form onSubmit={handleSaveService} className="space-y-3 text-xs">

                <div className="grid grid-cols-2 gap-3">
                  {/* Selezione Cliente */}
                  <div className="relative" ref={formClientRef}>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">CLIENTE *</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-slate-800 focus:bg-white focus:border-emerald-600 outline-none"
                      value={formClientSearch}
                      onChange={(e) => {
                        setFormClientSearch(e.target.value)
                        setShowFormClientDropdown(true)
                        setClientId('')
                      }}
                      onFocus={() => setShowFormClientDropdown(true)}
                      placeholder="Cerca cliente..."
                    />

                    {showFormClientDropdown && (
                      <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-300 rounded shadow-lg max-h-40 overflow-y-auto z-[100] divide-y divide-slate-100">
                        {filteredFormClientsList.map(c => (
                          <div
                            key={c.id}
                            onClick={() => {
                              setClientId(c.id)
                              setFormClientSearch(c.name)
                              setShowFormClientDropdown(false)
                            }}
                            className="p-2 hover:bg-emerald-50 cursor-pointer text-slate-700"
                          >
                            {c.name}
                          </div>
                        ))}
                        {filteredFormClientsList.length === 0 && (
                          <div className="p-2 text-slate-400 italic">Nessun cliente trovato.</div>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">CLIENTE/FORNITORE *</label>
                    <input
                      type="text"
                      className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-slate-800 focus:bg-white focus:border-emerald-600 outline-none"
                      value={thirdPartyName}
                      onChange={(e) => setThirdPartyName(e.target.value)}
                      placeholder="Nome controparte..."
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">TIPOLOGIA SERVIZIO *</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-slate-800 focus:bg-white focus:border-emerald-600 outline-none font-medium"
                    value={isVendor ? 'true' : 'false'}
                    onChange={(e) => setIsVendor(e.target.value === 'true')}
                  >
                    <option value="false">Servizio in Vendita</option>
                    <option value="true">Servizio in Acquisto (Fornitore)</option>
                  </select>
                </div>

                {/* Selezione Codice CPA */}
                <div className="relative" ref={cpaRef}>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">CODICE CPA *</label>
                  <input
                    type="text"
                    className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-slate-800 focus:bg-white focus:border-emerald-600 outline-none font-mono"
                    value={cpaSearchQuery}
                    onClick={() => setShowCpaDropdown(true)}
                    onChange={(e) => {
                      setCpaSearchQuery(e.target.value)
                      setCpaCode(e.target.value)
                      setShowCpaDropdown(true)
                    }}
                    placeholder="Digita codice CPA..."
                    required
                  />

                  {showCpaDropdown && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-300 rounded shadow-lg max-h-48 overflow-y-auto z-[100] divide-y divide-slate-100">
                      {filteredCpaList.map((item) => (
                        <div
                          key={item.code}
                          onClick={() => handleSelectCpaItem(item)}
                          className="p-2 hover:bg-emerald-50 cursor-pointer flex justify-between items-center"
                        >
                          <div>
                            <span className="font-bold text-emerald-700 font-mono mr-2">{item.code}</span>
                            <span className="text-slate-600">{item.description}</span>
                          </div>
                        </div>
                      ))}
                      {filteredCpaList.length === 0 && (
                        <div className="p-2 text-slate-400 italic">Nessun codice trovato.</div>
                      )}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">DESCRIZIONE SERVIZIO *</label>
                  <textarea
                    rows="2"
                    className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-slate-800 focus:bg-white focus:border-emerald-600 outline-none"
                    value={serviceDescription}
                    onChange={(e) => setServiceDescription(e.target.value)}
                    placeholder="Descrizione dettagliata..."
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">EROGAZIONE (I / R) *</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-slate-800 focus:bg-white focus:border-emerald-600 outline-none font-medium"
                      value={delivery}
                      onChange={(e) => setDelivery(e.target.value)}
                      required
                    >
                      <option value="I">I (Immediata / Interna)</option>
                      <option value="R">R (Rilasciata / Remota)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">INCASSO (A / B / X) *</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-slate-800 focus:bg-white focus:border-emerald-600 outline-none font-medium"
                      value={collectionType}
                      onChange={(e) => setCollectionType(e.target.value)}
                      required
                    >
                      <option value="A">A (Rimessa diretta)</option>
                      <option value="B">B (Bonifico bancario)</option>
                      <option value="X">X (Altro)</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-3 py-1.5 rounded border border-slate-300 text-slate-600 hover:bg-slate-100 font-medium transition-colors"
                  >
                    Annulla
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-semibold shadow-xs transition-colors"
                  >
                    Salva
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

      </div>
    </>
  )
}
