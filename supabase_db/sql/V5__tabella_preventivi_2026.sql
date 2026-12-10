-- =====================================================================
-- TABELLA: preventivi (V5)
-- Database: Supabase / PostgreSQL
-- Creato: 2026-12-04
--
-- Da incollare nel SQL Editor di Supabase ed eseguire (Run).
-- Isolamento ruoli gestito a livello applicativo (Spring Security / JWT),
-- coerente con il resto dello schema public e con l'utenza arcade_app_test.
-- =====================================================================

create table if not exists public.preventivi (

  -- 1. chiave primaria
  numero_preventivo                   text        primary key,

  -- 2-6. tracciabilita' autore
  data_creazione                      timestamptz,
  autore                              text,
  autore_delegato                     text,
  autore_modifica                     text,
  autore_modifica_delegato            text,

  -- 7-12. organizzazione, fuso orario e date
  business_unit_proprietaria          text,
  codice_fuso_orario_conversione_utc  integer,
  data_creazione_record               timestamptz not null default now(),
  data_emissione                      date,
  data_modifica                       timestamptz not null default now(),
  data_scadenza                       date,

  -- 13-14. contesto fiera
  edizione                            integer,
  id_espositore                       text,

  -- 15-16. importi
  imponibile                          numeric(14,2),
  imponibile_scontato                 numeric(14,2),

  -- 17-18
  motivo_stato                        text,
  note                                text,

  -- 19-21. versioning e import
  numero_versione                     bigint      default 1,
  numero_versione_regola_fuso_orario  integer,
  numero_sequenza_importazione        integer,

  -- 22-25
  preventivo                          text,
  proprietario                        text,
  sconto                              numeric(14,2) default 0,
  codice_stand                        text,

  -- 26-29. stato e titolarita'
  stato                               text,
  stato_preventivo                    text,
  team_proprietario                   text,
  utente_proprietario                 text,

  -- vincoli di coerenza
  constraint preventivi_importi_non_negativi
    check (
      (imponibile          is null or imponibile          >= 0) and
      (imponibile_scontato is null or imponibile_scontato >= 0) and
      (sconto              is null or sconto              >= 0)
    ),
  constraint preventivi_scadenza_dopo_emissione
    check (data_scadenza is null or data_emissione is null or data_scadenza >= data_emissione)
);

-- ---------------------------------------------------------------------
-- Etichette originali (visibili nel Table Editor di Supabase)
-- ---------------------------------------------------------------------
comment on table  public.preventivi is 'Preventivi (quotes) importati/gestiti dal CRM';

comment on column public.preventivi.numero_preventivo                  is '1. Numero preventivo (colonna primaria)';
comment on column public.preventivi.data_creazione                     is '2. Data creazione';
comment on column public.preventivi.autore                             is '3. Autore';
comment on column public.preventivi.autore_delegato                    is '4. Autore (delegato)';
comment on column public.preventivi.autore_modifica                    is '5. Autore modifica';
comment on column public.preventivi.autore_modifica_delegato           is '6. Autore modifica (delegato)';
comment on column public.preventivi.business_unit_proprietaria         is '7. Business Unit proprietaria';
comment on column public.preventivi.codice_fuso_orario_conversione_utc is '8. Codice fuso orario conversione UTC';
comment on column public.preventivi.data_creazione_record              is '9. Data creazione record (default: now())';
comment on column public.preventivi.data_emissione                     is '10. Data emissione';
comment on column public.preventivi.data_modifica                      is '11. Data modifica (aggiornata dal trigger)';
comment on column public.preventivi.data_scadenza                      is '12. Data scadenza';
comment on column public.preventivi.edizione                           is '13. Edizione';
comment on column public.preventivi.id_espositore                      is '14. Espositore (ID espositore)';
comment on column public.preventivi.imponibile                         is '15. Imponibile';
comment on column public.preventivi.imponibile_scontato                is '16. Imponibile scontato';
comment on column public.preventivi.motivo_stato                       is '17. Motivo stato';
comment on column public.preventivi.note                               is '18. Note';
comment on column public.preventivi.numero_versione                    is '19. Numero di versione';
comment on column public.preventivi.numero_versione_regola_fuso_orario is '20. Numero di versione regola fuso orario';
comment on column public.preventivi.numero_sequenza_importazione       is '21. Numero sequenza importazione';
comment on column public.preventivi.preventivo                         is '22. Preventivo (nome/oggetto del preventivo)';
comment on column public.preventivi.proprietario                       is '23. Proprietario';
comment on column public.preventivi.sconto                             is '24. Sconto';
comment on column public.preventivi.codice_stand                       is '25. Stand (Codice stand)';
comment on column public.preventivi.stato                              is '26. Stato';
comment on column public.preventivi.stato_preventivo                   is '27. Stato preventivo';
comment on column public.preventivi.team_proprietario                  is '28. Team proprietario';
comment on column public.preventivi.utente_proprietario                is '29. Utente proprietario';

-- ---------------------------------------------------------------------
-- Trigger: aggiorna data_modifica a ogni UPDATE e incrementa la versione
-- ---------------------------------------------------------------------
create or replace function public.preventivi_aggiorna_data_modifica()
returns trigger
language plpgsql
as $$
begin
  new.data_modifica   := now();
  new.numero_versione := coalesce(old.numero_versione, 0) + 1;
  return new;
end;
$$;

drop trigger if exists trg_preventivi_data_modifica on public.preventivi;

create trigger trg_preventivi_data_modifica
  before update on public.preventivi
  for each row
  execute function public.preventivi_aggiorna_data_modifica();

-- ---------------------------------------------------------------------
-- Indici (sui campi usati per filtrare e ordinare)
-- ---------------------------------------------------------------------
create index if not exists idx_preventivi_id_espositore      on public.preventivi (id_espositore);
create index if not exists idx_preventivi_codice_stand       on public.preventivi (codice_stand);
create index if not exists idx_preventivi_edizione           on public.preventivi (edizione);
create index if not exists idx_preventivi_stato_preventivo   on public.preventivi (stato_preventivo);
create index if not exists idx_preventivi_stato              on public.preventivi (stato);
create index if not exists idx_preventivi_data_emissione     on public.preventivi (data_emissione desc);
create index if not exists idx_preventivi_data_scadenza      on public.preventivi (data_scadenza);
create index if not exists idx_preventivi_utente_proprietario on public.preventivi (utente_proprietario);
create index if not exists idx_preventivi_team_proprietario  on public.preventivi (team_proprietario);
create index if not exists idx_preventivi_seq_importazione   on public.preventivi (numero_sequenza_importazione);

-- ---------------------------------------------------------------------
-- Permessi operativi per l'utenza applicativa backend (no RLS)
-- ---------------------------------------------------------------------
grant select, insert, update, delete on table public.preventivi to arcade_app_test;