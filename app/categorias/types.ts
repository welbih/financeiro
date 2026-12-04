export type Categoria = { id: number; nome: string; tipoLancamento: "DESPESA" | "RECEITA"; dataVencimento: string | null; dataPrevisaoPagamento: string | null };
export type CategoriaInput = Omit<Categoria, "id" | "dataVencimento" | "dataPrevisaoPagamento"> & { dataVencimento?: string | null; dataPrevisaoPagamento?: string | null };
export type CategoriaPage = { content: Categoria[]; page: number; size: number; totalElements: number; totalPages: number };
export type CategoriaResult = { data?: CategoriaPage; error?: string };
export type CategoriaOptions = { data?: Categoria[]; error?: string };
