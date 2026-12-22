import ValidationSchema from '@helpers/validationSchema'
import { ITransactionSide, ITransactionType, NetworksEnum } from '@types'
import Joi from 'joi'

const network = Joi.string().valid(...Object.values(NetworksEnum))
const address = ValidationSchema.joiAddress
// Both keys required: an item missing one would pass validation and fail later as a 500.
const accountRef = Joi.object({ network: network.required(), address: address.required() })
const accounts = Joi.array().items(accountRef).max(100).required()
const refs = Joi.array().items(accountRef).max(50).optional()

const pagination = (sort: string) =>
  Joi.object({
    page: Joi.number().integer().min(1).max(10000).optional().default(1),
    pageSize: Joi.number().integer().min(1).max(50).optional().default(10),
    order: Joi.string().valid('asc', 'desc').optional().default('desc'),
    sort: Joi.string().valid(sort).optional().default(sort),
    search: Joi.string().max(256).allow('').optional(),
  })
    .optional()
    .default()

const WorkspaceSchema = {
  suggestionAddress: Joi.object({ address: address.required() }),
  suggestionPagination: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    pageSize: Joi.number().integer().min(1).max(50).optional().default(10),
  }),

  accounts: Joi.object({ accounts }),

  track: Joi.object({ accounts }),

  // Each address can cost a provider call, so the request is smaller than the other account queries.
  valuations: Joi.object({ accounts: accounts.max(50) }),

  governances: Joi.object({ accounts }),

  assets: Joi.object({
    accounts,
    filters: Joi.object({
      network: network.optional(),
      tokenAddress: address.optional(),
      includeSpam: Joi.boolean().optional().default(false),
    })
      .with('tokenAddress', 'network')
      .optional()
      .default(),
    pagination: pagination('amountUsd'),
  }),

  transactions: Joi.object({
    accounts,
    filters: Joi.object({
      network: network.optional(),
      tokenAddress: address.optional(),
      fromAddress: address.optional(),
      toAddress: address.optional(),
      side: Joi.string()
        .valid(...Object.values(ITransactionSide))
        .optional(),
      type: Joi.string()
        .valid(...Object.values(ITransactionType))
        .optional(),
      includeSpam: Joi.boolean().optional().default(false),
    })
      .with('tokenAddress', 'network')
      .optional()
      .default(),
    pagination: pagination('blockTimestamp'),
  }),

  proposals: Joi.object({
    accounts,
    plugins: refs,
    filters: Joi.object({
      network: network.optional(),
      pluginAddress: address.optional(),
      creatorAddress: address.optional(),
      isExecuted: Joi.boolean().optional(),
      isSubProposal: Joi.boolean().optional().default(false),
    })
      .with('pluginAddress', 'network')
      .optional()
      .default(),
    pagination: pagination('blockTimestamp'),
  }),

  members: Joi.object({
    accounts,
    governances: refs,
    filters: Joi.object({
      network: network.optional(),
      memberAddress: address.optional(),
      governanceAddress: address.optional(),
      role: Joi.string().valid('member', 'owner').optional(),
    })
      .with('governanceAddress', 'network')
      .optional()
      .default(),
    pagination: pagination('address'),
  }),

  todo: Joi.object({
    accounts,
    memberAddress: address.required(),
    filters: Joi.object({ network: network.optional() }).optional().default(),
  }),
}

export default WorkspaceSchema
