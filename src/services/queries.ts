import { useQuery } from '@tanstack/react-query';

import { ajo } from './ajo';
import { bank } from './bank';
import { autopay } from './autopay';
import { business } from './business';
import { escrow } from './escrow';
import { type Network, products, type TvProvider } from './products';
import { cards } from './cards';
import { profile } from './profile';
import { rewards } from './rewards';
import { sales } from './sales';
import { savings } from './savings';
import { spendSave } from './spend-save';
import { support } from './support';
import { trader } from './trader';

export const useAccount = () => useQuery({ queryKey: ['account'], queryFn: bank.getAccount });

export const useTransactions = () =>
  useQuery({ queryKey: ['transactions'], queryFn: bank.getTransactions });

export const useTransaction = (id: string) =>
  useQuery({ queryKey: ['transactions', id], queryFn: () => bank.getTransaction(id) });

export const useRecipients = () =>
  useQuery({ queryKey: ['recipients'], queryFn: bank.getRecipients });

/** Looks up the owner of an account once the bank and all 10 digits are in. */
export const useAccountName = (bankName: string | null, accountNumber: string) =>
  useQuery({
    queryKey: ['name', bankName, accountNumber],
    queryFn: () => bank.findName(bankName ?? '', accountNumber),
    enabled: bankName !== null && accountNumber.length === 10,
    retry: false,
  });

export const useGoals = () => useQuery({ queryKey: ['goals'], queryFn: savings.getGoals });

export const useGoal = (id: string) =>
  useQuery({ queryKey: ['goals', id], queryFn: () => savings.getGoal(id) });

export const useGoalTransactions = (id: string) =>
  useQuery({
    queryKey: ['goals', id, 'transactions'],
    queryFn: () => savings.getGoalTransactions(id),
  });

export const useAutoPayments = () => useQuery({ queryKey: ['autos'], queryFn: autopay.getAll });

export const useAutoPayment = (id: string) =>
  useQuery({ queryKey: ['autos', id], queryFn: () => autopay.get(id) });

/** Checks for changes every 5 seconds while `live`. */
export const useTrader = (live = false, enabled = true) =>
  useQuery({
    queryKey: ['trader'],
    queryFn: trader.get,
    refetchInterval: live ? 5000 : false,
    enabled,
  });

/** Checks for new orders every 5 seconds while `live`. */
export const useBotOrders = (live = false) =>
  useQuery({
    queryKey: ['bot-orders'],
    queryFn: trader.getOrders,
    refetchInterval: live ? 5000 : false,
  });

export const useLocks = () => useQuery({ queryKey: ['locks'], queryFn: savings.getLocks });

export const useSpendSave = () =>
  useQuery({ queryKey: ['spend-save'], queryFn: spendSave.get });

export const useCircles = () => useQuery({ queryKey: ['circles'], queryFn: ajo.getMine });

export const usePublicCircles = () =>
  useQuery({ queryKey: ['circles', 'public'], queryFn: ajo.getPublic });

export const useAjoChecked = () =>
  useQuery({ queryKey: ['ajo-checked'], queryFn: ajo.getChecked });

export const useCircle = (id: string) =>
  useQuery({ queryKey: ['circles', 'one', id], queryFn: () => ajo.get(id) });

export const useLimits = () => useQuery({ queryKey: ['limits'], queryFn: bank.getLimits });

export const useOlderSpending = () =>
  useQuery({ queryKey: ['older-spending'], queryFn: bank.getOlderSpending });

export const useDataPlans = (network: Network | null) =>
  useQuery({
    queryKey: ['data-plans', network],
    queryFn: () => products.getDataPlans(network ?? 'MTN'),
    enabled: network !== null,
  });

export const useTvPlans = (provider: TvProvider) =>
  useQuery({ queryKey: ['tv-plans', provider], queryFn: () => products.getTvPlans(provider) });

/** Looks up a meter or TV card once every digit is in. */
export const useCustomer = (company: string, number: string, digits: number) =>
  useQuery({
    queryKey: ['customer', company, number],
    queryFn: () => products.findCustomer(company, number),
    enabled: company !== '' && number.length === digits,
    retry: false,
  });

export const useFlights = (from: string, to: string, date: number) =>
  useQuery({
    queryKey: ['flights', from, to, date],
    queryFn: () => products.searchFlights(from, to, date),
    enabled: from !== '' && to !== '' && from !== to && date > 0,
  });

export const useStocks = () => useQuery({ queryKey: ['stocks'], queryFn: products.getStocks });

export const useStock = (ticker: string) =>
  useQuery({ queryKey: ['stocks', ticker], queryFn: () => products.getStock(ticker) });

export const useCards = () => useQuery({ queryKey: ['cards'], queryFn: cards.getAll });

export const useCard = (id: string) =>
  useQuery({ queryKey: ['cards', id], queryFn: () => cards.get(id) });

export const useEscrows = () => useQuery({ queryKey: ['escrows'], queryFn: escrow.getAll });

export const useEscrow = (id: string) =>
  useQuery({ queryKey: ['escrows', id], queryFn: () => escrow.get(id) });

export const useBusiness = () => useQuery({ queryKey: ['business'], queryFn: business.get });

export const useSales = (enabled = true) =>
  useQuery({ queryKey: ['sales'], queryFn: sales.getAll, enabled });

export const useSale = (id: string) =>
  useQuery({ queryKey: ['sales', id], queryFn: () => sales.get(id) });

export const useMessages = () => useQuery({ queryKey: ['messages'], queryFn: support.getMessages });

export const useDisputes = () => useQuery({ queryKey: ['disputes'], queryFn: support.getDisputes });

export const useDispute = (id: string) =>
  useQuery({ queryKey: ['disputes', id], queryFn: () => support.getDispute(id) });

export const useRewards = () => useQuery({ queryKey: ['rewards'], queryFn: rewards.get });

export const useProfile = (enabled = true) =>
  useQuery({ queryKey: ['profile'], queryFn: profile.get, enabled });

export const useDevices = () => useQuery({ queryKey: ['devices'], queryFn: profile.getDevices });

export const useNotices = () => useQuery({ queryKey: ['notices'], queryFn: profile.getNotices });
