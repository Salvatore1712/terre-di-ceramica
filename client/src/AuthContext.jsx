// Contesto di autenticazione: rende l'utente collegato disponivbile in tutta la app
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

const AuthContext = createContext(null)

export function AuthProvider({children}) {
    const [utente, setUtente] = useState(null)
    const [caricato, setCaricato] = useState(false)

    //all'avvio chiedo al server se esiste già una sessione aperta
    useEffect(() => {
        api(`/auth/me`)
        .then((dati) => setUtente(dati))
        .finally(() => setCaricato(true))
    }, [])

    async function login(email, password) {
        const dati = await api(`/auth/login`, `POST`, {email, password})
        setUtente(dati)
        return dati
    }

    async function registrazione(campi) {
        const dati = await api(`/auth/registrazione`, `POST`, campi)
        setUtente(dati)
    }

    async function logout() {
        await api(`/auth/logout`, `POST`)
        setUtente(null)
    }

    return (
        <AuthContext.Provider value={{utente, caricato, login, registrazione, logout}}>
            {children}
        </AuthContext.Provider>
    )
}

// Hook di comodo: const { utente } = useAuth();
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext);
}