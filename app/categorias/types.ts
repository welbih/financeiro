export type Categoria = { id: number; nome: string; tipoLancamento: "DESPESA" | "RECEITA"; diaVencimento: number | null; diaPrevisaoPagamento: number | null };
export type CategoriaInput = Omit<Categoria, "id" | "diaVencimento" | "diaPrevisaoPagamento"> & { diaVencimento?: number | null; diaPrevisaoPagamento?: number | null };
export type CategoriaPage = { content: Categoria[]; page: number; size: number; totalElements: number; totalPages: number };
export type CategoriaResult = { data?: CategoriaPage; error?: string };
export type CategoriaOptions = { data?: Categoria[]; error?: string };
