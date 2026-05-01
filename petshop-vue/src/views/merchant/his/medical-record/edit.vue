<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import { getMerchantMedicalRecordById, createMerchantMedicalRecord, updateMerchantMedicalRecord } from '@/api/merchant-medical'
import { useAsync } from '@/composables'

const route = useRoute()
const router = useRouter()
const isEdit = computed(() => !!route.params.id)
const recordId = computed(() => Number(route.params.id))

const formData = reactive({
  petId: undefined as number | undefined,
  petName: '',
  petType: '',
  petBreed: '',
  petAge: undefined as number | undefined,
  petGender: '',
  petWeight: undefined as number | undefined,
  ownerName: '',
  ownerPhone: '',
  chiefComplaint: '',
  presentIll