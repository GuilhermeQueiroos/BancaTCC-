const BASE_URL = "http://localhost:3001";

export async function request<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
    const resposta = await fetch(`${BASE_URL}${caminho}`, {
        headers: { "Content-Type": "application/json" },
        ...opcoes,
    });

    if (!resposta.ok) {
        throw new Error(`Erro ${resposta.status} em ${caminho}`);
    }

    return resposta.json();
}
