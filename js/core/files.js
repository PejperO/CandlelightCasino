/* Pliki gracza: zapis na dysk i wybranie pliku z dysku. Jedyne miejsce, które w tym celu dotyka strony. */

export const files = {
  /** Przeglądarka zapisuje plik tam, gdzie wszystkie pobrane. */
  save(name, bytes) {
    const link = document.createElement('a'), url = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
    Object.assign(link, { href: url, download: name });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  },

  /** Pyta o plik i podaje jego bajty. Kto się rozmyśli, nie dostaje nic. */
  open(done) {
    const input = document.createElement('input');
    input.type = 'file'; // bez accept, bo telefony nie znają naszego rozszerzenia i wyszarzyłyby plik
    input.addEventListener('change', async () => { const [file] = input.files; if (file) done(file.size > 2 ** 20 ? new Uint8Array() : new Uint8Array(await file.arrayBuffer())); });
    input.click();
  },
};
