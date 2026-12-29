(function(root) {
'use strict';
// Base exclusivamente sintética. Um registro por revisão de uma ação, não por incidente.
const columns=['id','incidentId','version','updatedAt','area','responsible','title','openedAt','dueAt','status','closedAt'];
const rows=[
['AC-001','INC-01',1,'2027-01-06T10:00:00Z','Produção','Equipe Alfa','Revisar sequência de inspeção','2027-01-04','2027-01-10','Aberta',''],
['AC-001','INC-01',2,'2027-01-09T11:00:00Z','Produção','Equipe Alfa','Revisar sequência de inspeção','2027-01-04','2027-01-10','Em andamento',''],
['AC-002','INC-01',1,'2027-01-04T09:00:00Z','Produção','Equipe Beta','Padronizar formulário de passagem','2027-01-04','2027-01-15','Aberta',''],
['AC-003','INC-02',1,'2026-12-21T12:00:00Z','Qualidade','Equipe Gama','Conferir critérios de amostragem','2026-12-20','2027-01-08','Aberta',''],
['AC-003','INC-02',2,'2027-01-07T13:00:00Z','Qualidade','Equipe Gama','Conferir critérios de amostragem','2026-12-20','2027-01-08','Concluída','2027-01-07'],
['AC-004','INC-03',1,'2027-01-05T14:00:00Z','Logística','Equipe Delta','Ajustar rota fictícia de expedição','2027-01-05','2027-01-12','Em andamento',''],
['AC-005','INC-03',1,'2027-01-05T14:10:00Z','Logística','Equipe Delta','Revisar checklist de recebimento','2027-01-05','2027-01-22','Aberta',''],
['AC-006','INC-04',1,'2027-01-06T08:30:00Z','Manutenção','Equipe Alfa','Inspecionar componente de bancada','2027-01-06','2027-01-14','Aberta',''],
['AC-007','INC-05',1,'2026-12-29T15:00:00Z','Qualidade','Equipe Gama','Atualizar identificação de lote simulado','2026-12-29','2027-01-09','Aberta',''],
['AC-007','INC-05',2,'2027-01-10T10:00:00Z','Qualidade','Equipe Gama','Atualizar identificação de lote simulado','2026-12-29','2027-01-09','Concluída','2027-01-10'],
['AC-008','INC-06',1,'2027-01-09T09:15:00Z','Produção','Equipe Beta','Avaliar instrução visual alternativa','2027-01-09','2027-01-18','Cancelada',''],
['AC-009','INC-07',1,'2026-12-19T10:00:00Z','Manutenção','Equipe Delta','Revisar calendário de manutenção','2026-12-19','2026-12-30','Em andamento',''],
['AC-010','INC-07',1,'2027-01-03T08:00:00Z','Manutenção','Equipe Delta','Validar registro de inspeção','2027-01-03','2027-01-15','Em andamento',''],
['AC-011','INC-08',1,'2027-01-02T10:00:00Z','Logística','Equipe Beta','Conferir organização de endereços','2027-01-02','2027-01-11','Aberta',''],
['AC-011','INC-08',2,'2027-01-12T10:00:00Z','Logística','Equipe Beta','Conferir organização de endereços','2027-01-02','2027-01-11','Concluída','2027-01-12'],
['AC-012','INC-09',1,'2027-01-10T09:00:00Z','Produção','Equipe Alfa','Atualizar orientação de troca de turno','2027-01-10','2027-01-20','Aberta',''],
['AC-013','INC-09',1,'2027-01-03T09:00:00Z','Produção','Equipe Alfa','Organizar bancada demonstrativa','2027-01-03','2027-01-11','Aberta',''],
['AC-014','INC-10',1,'2027-01-06T09:00:00Z','Qualidade','Equipe Gama','Analisar roteiro de conferência','2027-01-06','2027-01-16','Em andamento',''],
['AC-015','INC-11',1,'2027-01-12T09:00:00Z','Logística','','Definir responsável pela revisão','2027-01-12','2027-01-13','Aberta',''],
['AC-016','INC-12',1,'2027-01-04T08:00:00Z','Manutenção','Equipe Beta','Consolidar evidências simuladas','2027-01-04','','Em andamento',''],
['AC-017','INC-13',1,'2027-01-07T09:00:00Z','Qualidade','Equipe Gama','Verificar instrumento de teste','2027-01-07','2027-01-13','Em andamento',''],
['AC-017','INC-13',2,'2027-01-13T09:00:00Z','Qualidade','Equipe Gama','Verificar instrumento de teste','2027-01-07','2027-01-13','Concluída','2027-01-13'],
['AC-018','INC-14',1,'2027-01-09T11:00:00Z','Logística','Equipe Delta','Acompanhar piloto de organização','2027-01-09','2027-01-23','Aberta',''],
['AC-019','INC-15',1,'2027-01-04T11:00:00Z','Produção','Equipe Alfa','Validar auditoria de rotina','2027-01-04','2027-01-07','Aberta',''],
['AC-019','INC-15',2,'2027-01-07T09:00:00Z','Produção','Equipe Alfa','Validar auditoria de rotina','2027-01-04','2027-01-07','Concluída','2027-01-07'],
['AC-020','INC-16',1,'2027-01-11T11:00:00Z','Manutenção','Equipe Delta','Planejar checagem de ferramentas','2027-01-11','2027-01-25','Aberta',''],
['AC-021','INC-17',1,'2027-01-03T11:00:00Z','Qualidade','Equipe Gama','Rever critério fictício descontinuado','2027-01-03','2027-01-05','Cancelada',''],
['AC-022','INC-17',1,'2027-01-07T08:20:00Z','Qualidade','Equipe Gama','Conferir relatório demonstrativo','2027-01-07','2027-01-15','Aberta',''],
['AC-023','INC-18',1,'2027-01-12T09:45:00Z','Produção','Equipe Beta','Verificar sequência de apontamento','2027-01-12','2027-01-14','Em andamento',''],
['AC-024','INC-18',1,'2027-01-13T08:00:00Z','Produção','Equipe Beta','Testar fluxo de registro','2027-01-13','2027-01-17','Aberta',''],
['AC-024','INC-18',1,'2027-01-13T08:00:00Z','Produção','Equipe Beta','Testar fluxo de registro','2027-01-13','2027-01-17','Aberta','']
];
const data=rows.map(r=>Object.fromEntries(columns.map((c,i)=>[c,r[i]])));
if(typeof module==='object'&&module.exports){module.exports=data;return}
root.OPS_DATA=data;
})(typeof window==='object'?window:globalThis);
