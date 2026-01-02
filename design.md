# LavaCar - Design Document

## Identidade Visual

**Nome:** LavaCar  
**Estilo:** Premium, moderno, profissional, intuitivo

### Paleta de Cores
- **Azul Escuro (Primary):** #1E3A5F - Cor principal, transmite confiança e profissionalismo
- **Preto (Background Dark):** #0D1117 - Fundo em modo escuro
- **Dourado (Accent):** #D4AF37 - Detalhes premium, destaques importantes
- **Branco (Background Light):** #FFFFFF - Fundo em modo claro
- **Cinza Claro (Surface):** #F5F7FA - Cards e superfícies elevadas
- **Cinza Escuro (Muted):** #6B7280 - Textos secundários

---

## Lista de Telas

### 1. Dashboard (Home)
- Lucro do dia em destaque
- OS pendentes (quantidade)
- Meta x Realizado (barra de progresso)
- Atalhos rápidos: Nova OS, Novo Cliente, Caixa
- Alertas inteligentes (caixa negativo, OS paradas)

### 2. Ordens de Serviço
- Lista de OS com filtros (status, data, funcionário)
- Card de OS: número, cliente, veículo, valor, status
- Botão flutuante para nova OS

### 3. Nova/Editar OS
- Seleção de cliente (busca ou novo)
- Tipo de veículo (ícones visuais)
- Tamanho do veículo (P/M/G)
- Nível de sujeira (Leve/Normal/Pesado)
- Serviços (checkboxes com valores)
- Funcionário responsável
- Valor calculado automaticamente
- Status de pagamento

### 4. Clientes
- Lista de clientes com busca
- Card: nome, telefone, total de serviços
- Histórico de serviços por cliente

### 5. Novo/Editar Cliente
- Nome completo
- Telefone
- Placa do veículo (opcional)
- Observações

### 6. Funcionários
- Lista de funcionários
- Card: nome, perfil, comissão do mês
- Indicador de produtividade

### 7. Novo/Editar Funcionário
- Nome completo
- Perfil (Dono/Gerente/Funcionário)
- Tipo de comissão (% ou valor fixo)
- Valor da comissão

### 8. Caixa
- Saldo atual em destaque
- Entradas do dia
- Saídas do dia
- Lista de movimentações
- Botões: Nova Entrada, Nova Saída

### 9. Nova Movimentação
- Tipo (Entrada/Saída)
- Categoria (OS paga, Produtos, Água, Energia, etc.)
- Valor
- Descrição
- Data

### 10. Financeiro
- Resumo: Receita, Custos, Lucro
- Fechamento diário/mensal/anual
- Gráficos de desempenho
- DRE simplificado

### 11. Relatórios
- Filtros por período
- Relatório por serviço
- Relatório por veículo
- Relatório por funcionário
- Exportar dados

### 12. Agendamento
- Calendário visual
- Lista de agendamentos do dia
- Novo agendamento
- Integração com OS

### 13. Configurações
- Valores base por tipo de veículo
- Acréscimos por tamanho/sujeira
- Percentual de desconto fidelidade
- Dados da empresa

### 14. Contas a Pagar/Receber
- Lista de contas com vencimento
- Alertas de vencimento próximo
- Marcar como pago

---

## Fluxos Principais

### Fluxo 1: Criar Nova OS
1. Dashboard → Botão "Nova OS"
2. Selecionar cliente (buscar ou criar novo)
3. Selecionar tipo de veículo
4. Selecionar tamanho e nível de sujeira
5. Marcar serviços desejados
6. Sistema calcula valor automaticamente
7. Selecionar funcionário responsável
8. Confirmar criação → OS criada com status "Pendente"
9. Tempo de serviço inicia automaticamente

### Fluxo 2: Finalizar OS
1. Lista de OS → Selecionar OS pendente
2. Marcar serviço como "Concluído"
3. Tempo de serviço para automaticamente
4. Selecionar forma de pagamento
5. Confirmar pagamento → Status "Pago"
6. Comissão calculada para funcionário
7. Valor entra no caixa automaticamente

### Fluxo 3: Controle de Caixa
1. Menu → Caixa
2. Visualizar saldo atual
3. Adicionar entrada manual ou saída
4. Categorizar movimentação
5. Sistema atualiza lucro real

### Fluxo 4: Aplicar Desconto Fidelidade
1. Ao criar OS, sistema verifica histórico do cliente
2. Se cliente tem 5+ lavagens, aplica 20% de desconto
3. Desconto aparece itemizado na OS

---

## Componentes Reutilizáveis

### Cards
- **OSCard:** Número, cliente, veículo, valor, status (cores diferentes)
- **ClientCard:** Nome, telefone, quantidade de serviços
- **EmployeeCard:** Nome, perfil, comissão
- **TransactionCard:** Tipo, categoria, valor, data

### Botões
- **PrimaryButton:** Fundo azul escuro, texto branco
- **SecondaryButton:** Borda azul, fundo transparente
- **AccentButton:** Fundo dourado, ações importantes
- **FloatingButton:** Botão circular flutuante para ações principais

### Inputs
- **TextInput:** Campo de texto padrão
- **SelectInput:** Seleção com dropdown
- **CheckboxGroup:** Múltipla seleção (serviços)
- **RadioGroup:** Seleção única (tamanho, sujeira)

### Indicadores
- **StatusBadge:** Pendente (amarelo), Concluído (verde), Pago (azul)
- **ProgressBar:** Meta x Realizado
- **AlertBanner:** Avisos importantes (vermelho/amarelo)

---

## Navegação

### Tab Bar (5 abas)
1. **Home** - Dashboard principal
2. **OS** - Ordens de Serviço
3. **Clientes** - Gestão de clientes
4. **Caixa** - Controle financeiro
5. **Menu** - Acesso a todas funcionalidades

### Menu Completo
- Dashboard
- Ordens de Serviço
- Clientes
- Funcionários
- Caixa
- Financeiro
- Relatórios
- Agendamento
- Contas a Pagar/Receber
- Configurações

---

## Responsividade

O app é otimizado para **mobile portrait (9:16)** com uso de uma mão:
- Botões grandes e espaçados (mínimo 44px altura)
- Ações principais na parte inferior da tela
- Navegação por tab bar fixa
- Cards com informações essenciais visíveis
- Scroll vertical para listas longas
