import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Truck, Ruler, Weight, Box, Save, Fuel, ArrowUp, ArrowLeftRight, MoveHorizontal, ShieldCheck, Check, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useVeiculo, Veiculo, VeiculoInput } from '@/hooks/useVeiculo';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';

const cargoTypes = [
  { value: 'comum', label: 'Carga Comum', icon: '📦' },
  { value: 'perigosa', label: 'Carga Perigosa', icon: '☢️' },
  { value: 'inflamavel', label: 'Carga Inflamável', icon: '🔥' },
  { value: 'refrigerada', label: 'Carga Refrigerada', icon: '❄️' },
  { value: 'viva', label: 'Carga Viva', icon: '🐄' },
];

const Vehicle: React.FC = () => {
  const navigate = useNavigate();
  const { 
    veiculos, 
    veiculoAtivo, 
    isLoading, 
    createVeiculo, 
    updateVeiculo, 
    setVeiculoAtivo, 
    deleteVeiculo,
    isCreating,
    isUpdating 
  } = useVeiculo();

  // Estado do formulário
  const [editingVeiculo, setEditingVeiculo] = useState<Veiculo | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [vehicleName, setVehicleName] = useState('');
  const [height, setHeight] = useState('');
  const [width, setWidth] = useState('');
  const [length, setLength] = useState('');
  const [weight, setWeight] = useState('');
  const [cargoType, setCargoType] = useState('comum');
  const [axleCount, setAxleCount] = useState('2');
  const [fuelConsumption, setFuelConsumption] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Preencher formulário ao editar
  useEffect(() => {
    if (editingVeiculo) {
      setVehicleName(editingVeiculo.nome_veiculo || '');
      setHeight(editingVeiculo.altura?.toString() || '');
      setWidth(editingVeiculo.largura?.toString() || '');
      setLength(editingVeiculo.comprimento?.toString() || '');
      setWeight(editingVeiculo.peso?.toString() || '');
      setCargoType(editingVeiculo.tipo_carga || 'comum');
      setAxleCount(editingVeiculo.numero_eixos?.toString() || '2');
      setFuelConsumption(editingVeiculo.consumo_combustivel?.toString() || '');
    }
  }, [editingVeiculo]);

  // Limpar formulário
  const clearForm = () => {
    setVehicleName('');
    setHeight('');
    setWidth('');
    setLength('');
    setWeight('');
    setCargoType('comum');
    setAxleCount('2');
    setFuelConsumption('');
    setEditingVeiculo(null);
    setIsCreatingNew(false);
  };

  const handleNumberInput = (value: string, setter: (v: string) => void) => {
    const sanitized = value.replace(/[^\d.,]/g, '').replace(',', '.');
    setter(sanitized);
  };

  const getFormData = (): VeiculoInput => ({
    nome_veiculo: vehicleName || null,
    altura: height ? parseFloat(height) : null,
    largura: width ? parseFloat(width) : null,
    comprimento: length ? parseFloat(length) : null,
    peso: weight ? parseFloat(weight) : null,
    tipo_carga: cargoType,
    numero_eixos: parseInt(axleCount),
    consumo_combustivel: fuelConsumption ? parseFloat(fuelConsumption) : null,
  });

  const handleSave = async () => {
    const data = getFormData();

    if (editingVeiculo) {
      updateVeiculo({ id: editingVeiculo.id, data });
    } else {
      createVeiculo(data);
    }

    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      clearForm();
    }, 2000);
  };

  const handleEdit = (veiculo: Veiculo) => {
    setEditingVeiculo(veiculo);
    setIsCreatingNew(false);
  };

  const handleNewVehicle = () => {
    clearForm();
    setIsCreatingNew(true);
  };

  const handleDelete = (id: string) => {
    deleteVeiculo(id);
    setDeleteConfirmId(null);
  };

  const isFormOpen = isCreatingNew || editingVeiculo !== null;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse">
          <Truck className="h-12 w-12 text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background safe-area-top safe-area-bottom">
      {/* Success Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className="text-center p-8"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                className="h-20 w-20 rounded-full bg-success mx-auto mb-4 flex items-center justify-center"
              >
                <Check className="h-10 w-10 text-success-foreground" />
              </motion.div>
              <h2 className="text-xl font-bold text-foreground mb-2">
                {editingVeiculo ? 'Veículo atualizado!' : 'Veículo adicionado!'}
              </h2>
              <p className="text-muted-foreground">
                Calculando rotas seguras para você.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remover veículo?</DialogTitle>
            <DialogDescription>
              Esta ação não pode ser desfeita. O veículo será removido permanentemente.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>
              Cancelar
            </Button>
            <Button variant="destructive" onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}>
              Remover
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm border-b border-border z-10">
        <div className="flex items-center gap-4 p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => isFormOpen ? clearForm() : navigate('/')}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-lg font-bold text-foreground">
              {isFormOpen ? (editingVeiculo ? 'Editar Veículo' : 'Novo Veículo') : 'Meus Gigantes'}
            </h1>
            <p className="text-sm text-muted-foreground">Rota Gigante</p>
          </div>
          {isFormOpen && (
            <Button
              variant="touch"
              size="sm"
              onClick={handleSave}
              disabled={isCreating || isUpdating}
            >
              <Save className="h-4 w-4 mr-2" />
              Salvar
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-6 max-w-lg mx-auto pb-20">
        {!isFormOpen ? (
          // Lista de veículos
          <>
            {veiculos.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-12"
              >
                <Truck className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
                <h2 className="text-lg font-semibold text-foreground mb-2">
                  Nenhum veículo cadastrado
                </h2>
                <p className="text-muted-foreground mb-6">
                  Adicione seu primeiro veículo para calcular rotas seguras
                </p>
                <Button variant="touch" onClick={handleNewVehicle}>
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Veículo
                </Button>
              </motion.div>
            ) : (
              <>
                {/* Lista de veículos */}
                <div className="space-y-3">
                  {veiculos.map((veiculo, index) => (
                    <motion.div
                      key={veiculo.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`bg-card rounded-2xl p-4 shadow-sm border ${
                        veiculo.ativo ? 'border-primary ring-2 ring-primary/20' : 'border-border'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${
                          veiculo.ativo ? 'bg-primary text-primary-foreground' : 'bg-muted'
                        }`}>
                          <Truck className="h-6 w-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-foreground truncate">
                              {veiculo.nome_veiculo || 'Veículo sem nome'}
                            </h3>
                            {veiculo.ativo && (
                              <span className="flex items-center gap-1 text-xs text-primary font-medium bg-primary/10 px-2 py-0.5 rounded-full">
                                <CheckCircle2 className="h-3 w-3" />
                                Ativo
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {veiculo.altura || '--'}m × {veiculo.largura || '--'}m × {veiculo.comprimento || '--'}m
                            {veiculo.peso ? ` • ${(veiculo.peso / 1000).toFixed(1)}t` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2 mt-3">
                        {!veiculo.ativo && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => setVeiculoAtivo(veiculo.id)}
                          >
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Usar este
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          className={veiculo.ativo ? 'flex-1' : ''}
                          onClick={() => handleEdit(veiculo)}
                        >
                          Editar
                        </Button>
                        {!veiculo.ativo && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeleteConfirmId(veiculo.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Botão adicionar */}
                <Button
                  variant="outline"
                  className="w-full h-14 border-dashed"
                  onClick={handleNewVehicle}
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Adicionar Novo Veículo
                </Button>
              </>
            )}
          </>
        ) : (
          // Formulário de edição/criação
          <>
            {/* Safety Info Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-warning/10 border border-warning/30 rounded-2xl p-4"
            >
              <div className="flex gap-3">
                <div className="h-10 w-10 rounded-xl bg-warning flex items-center justify-center flex-shrink-0">
                  <ShieldCheck className="h-5 w-5 text-warning-foreground" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground mb-1">Sua segurança depende da precisão</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    As medidas abaixo definem por onde você pode passar. Meça com atenção, considerando a carga atual, para evitar multas, danos ao veículo ou interdições de vias.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Vehicle Name */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card rounded-2xl p-4 shadow-sm border border-border"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Truck className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Identificação</h2>
                  <p className="text-xs text-muted-foreground">Nome do seu veículo</p>
                </div>
              </div>
              <Input
                placeholder="Ex: Scania R450"
                value={vehicleName}
                onChange={(e) => setVehicleName(e.target.value)}
                className="h-12"
              />
            </motion.div>

            {/* Dimensions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-card rounded-2xl p-4 shadow-sm border border-border"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-warning/10 flex items-center justify-center">
                  <Ruler className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Dimensões</h2>
                  <p className="text-xs text-muted-foreground">Medidas em metros</p>
                </div>
              </div>

              <div className="space-y-4">
                {/* Height */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <ArrowUp className="h-4 w-4 text-warning" />
                    <Label className="text-sm font-medium">Altura Máxima</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="text"
                      inputMode="decimal"
                      placeholder="4.40"
                      value={height}
                      onChange={(e) => handleNumberInput(e.target.value, setHeight)}
                      className="h-12 font-mono text-lg"
                    />
                    <span className="text-muted-foreground font-medium w-8">m</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Fundamental para viadutos e fiação</p>
                </div>

                {/* Width */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <ArrowLeftRight className="h-4 w-4 text-warning" />
                    <Label className="text-sm font-medium">Largura Total</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="text"
                      inputMode="decimal"
                      placeholder="2.60"
                      value={width}
                      onChange={(e) => handleNumberInput(e.target.value, setWidth)}
                      className="h-12 font-mono text-lg"
                    />
                    <span className="text-muted-foreground font-medium w-8">m</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Para ruas estreitas e túneis</p>
                </div>

                {/* Length */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <MoveHorizontal className="h-4 w-4 text-warning" />
                    <Label className="text-sm font-medium">Comprimento Total</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="text"
                      inputMode="decimal"
                      placeholder="18.60"
                      value={length}
                      onChange={(e) => handleNumberInput(e.target.value, setLength)}
                      className="h-12 font-mono text-lg"
                    />
                    <span className="text-muted-foreground font-medium w-8">m</span>
                  </div>
                  <p className="text-xs text-muted-foreground">Para avaliar curvas e esquinas</p>
                </div>
              </div>
            </motion.div>

            {/* Weight */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-card rounded-2xl p-4 shadow-sm border border-border"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                  <Weight className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Peso Bruto Total (PBT)</h2>
                  <p className="text-xs text-muted-foreground">Para pontes e limites de pavimento</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="text"
                  inputMode="decimal"
                  placeholder="45000"
                  value={weight}
                  onChange={(e) => handleNumberInput(e.target.value, setWeight)}
                  className="h-12 font-mono text-lg"
                />
                <span className="text-muted-foreground font-medium w-8">kg</span>
              </div>
            </motion.div>

            {/* Cargo Type & Axles */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="bg-card rounded-2xl p-4 shadow-sm border border-border"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-info/10 flex items-center justify-center">
                  <Box className="h-5 w-5 text-info" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Carga e Eixos</h2>
                  <p className="text-xs text-muted-foreground">Para cálculo de pedágio e restrições</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs">Tipo de Carga</Label>
                  <Select value={cargoType} onValueChange={setCargoType}>
                    <SelectTrigger className="h-12">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {cargoTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <span className="mr-2">{type.icon}</span>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Nº de Eixos</Label>
                  <Select value={axleCount} onValueChange={setAxleCount}>
                    <SelectTrigger className="h-12">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                        <SelectItem key={n} value={n.toString()}>
                          {n} eixos
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </motion.div>

            {/* Fuel Consumption */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-card rounded-2xl p-4 shadow-sm border border-border"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="h-10 w-10 rounded-xl bg-success/10 flex items-center justify-center">
                  <Fuel className="h-5 w-5 text-success" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Consumo Médio</h2>
                  <p className="text-xs text-muted-foreground">Para cálculo de custos de viagem</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Input
                  type="text"
                  inputMode="decimal"
                  placeholder="2.5"
                  value={fuelConsumption}
                  onChange={(e) => handleNumberInput(e.target.value, setFuelConsumption)}
                  className="h-12 font-mono text-lg"
                />
                <span className="text-muted-foreground font-medium whitespace-nowrap">km/l</span>
              </div>
            </motion.div>

            {/* Vehicle Preview */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="bg-gradient-to-br from-primary to-primary/80 rounded-2xl p-4 text-primary-foreground"
            >
              <div className="flex items-center gap-3 mb-4">
                <Truck className="h-6 w-6" />
                <h2 className="font-semibold">Resumo do Gigante</h2>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-primary-foreground/10 rounded-lg p-3">
                  <p className="text-primary-foreground/70 text-xs">Altura</p>
                  <p className="font-mono font-bold">{height || '--'} m</p>
                </div>
                <div className="bg-primary-foreground/10 rounded-lg p-3">
                  <p className="text-primary-foreground/70 text-xs">Largura</p>
                  <p className="font-mono font-bold">{width || '--'} m</p>
                </div>
                <div className="bg-primary-foreground/10 rounded-lg p-3">
                  <p className="text-primary-foreground/70 text-xs">Comprimento</p>
                  <p className="font-mono font-bold">{length || '--'} m</p>
                </div>
                <div className="bg-primary-foreground/10 rounded-lg p-3">
                  <p className="text-primary-foreground/70 text-xs">Peso (PBT)</p>
                  <p className="font-mono font-bold">{weight ? `${(parseFloat(weight)/1000).toFixed(1)}t` : '--'}</p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </div>
    </div>
  );
};

export default Vehicle;
