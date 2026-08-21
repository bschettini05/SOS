import { File, Paths } from 'expo-file-system';

const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000;

type StoredApiData<T> = {
  updatedAt: number;
  data: T;
};

type GetStoredApiDataResult<T> = {
  data: T;
  source: 'local' | 'api' | 'expired-local';
  updatedAt: number;
};

/**
 * Busca dados de uma API e mantém uma cópia JSON persistente no celular.
 *
 * Fluxo:
 * 1. Se o arquivo existir e tiver menos de 24h, retorna o arquivo.
 * 2. Se estiver vencido ou não existir, consulta a API.
 * 3. Salva a resposta da API no arquivo.
 * 4. Se a API falhar, retorna o arquivo antigo, quando disponível.
 */
export async function getStoredApiData<T>(
  fileName: string,
  apiUrl: string
): Promise<GetStoredApiDataResult<T>> {
  const file = new File(Paths.document, fileName);

  let localFile: StoredApiData<T> | null = null;

  /*
   * Tenta ler o arquivo salvo no celular.
   */
  if (file.exists) {
    try {
      const fileContent = await file.text();

      localFile = JSON.parse(
        fileContent
      ) as StoredApiData<T>;

      const fileAge = Date.now() - localFile.updatedAt;
      const isStillValid = fileAge < ONE_DAY_IN_MS;

      /*
       * Arquivo existe e ainda não completou 24 horas.
       */
      if (isStillValid) {
        return {
          data: localFile.data,
          source: 'local',
          updatedAt: localFile.updatedAt,
        };
      }
    } catch (error) {
      console.warn(
        `Não foi possível ler o arquivo ${fileName}:`,
        error
      );

      localFile = null;
    }
  }

  /*
   * O arquivo não existe, está corrompido ou possui mais de 24 horas.
   * Nesse caso, tenta consultar a API.
   */
  try {
    const response = await fetch(apiUrl);

    if (!response.ok) {
      throw new Error(
        `A API respondeu com o status ${response.status}`
      );
    }

    const apiData = (await response.json()) as T;
    const updatedAt = Date.now();

    const dataToStore: StoredApiData<T> = {
      updatedAt,
      data: apiData,
    };

    /*
     * File.write cria o arquivo quando necessário
     * e substitui seu conteúdo quando ele já existe.
     */
    file.write(JSON.stringify(dataToStore));

    return {
      data: apiData,
      source: 'api',
      updatedAt,
    };
  } catch (error) {
    console.error('Erro ao consultar a API:', error);

    /*
     * A API falhou, mas existe uma versão antiga armazenada.
     * Retornamos essa versão para o app continuar funcionando.
     */
    if (localFile !== null) {
      return {
        data: localFile.data,
        source: 'expired-local',
        updatedAt: localFile.updatedAt,
      };
    }

    /*
     * A API falhou e não existe nenhum arquivo salvo.
     */
    throw new Error(
      'Não foi possível acessar a API e não existem dados armazenados no celular.'
    );
  }
}