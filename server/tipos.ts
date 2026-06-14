export interface DocumentoEntrada {
  numero: string;
  tipo: string;
  dataExpedicao: string;
}

export interface EnderecoEntrada {
  rua: string;
  bairro: string;
  cidade: string;
  estado: string;
  pais: string;
  codigoPostal: string;
}

export interface TelefoneEntrada {
  ddd: string;
  numero: string;
}

export interface HospedeEntrada {
  nome: string;
  nomeSocial: string;
  dataNascimento: string;
  documento: DocumentoEntrada;
  endereco: EnderecoEntrada;
  telefone: TelefoneEntrada;
  titularId?: number;
}

export interface AcomodacaoEntrada {
  nome: string;
  descricao: string;
  camaSolteiro: number;
  camaCasal: number;
  suite: number;
  climatizacao: boolean;
  garagem: number;
  categoria: string;
}

export interface HospedagemEntrada {
  hospedeIds: number[];
  acomodacaoId: number;
}
