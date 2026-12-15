import { Request } from 'express';
import { ParamsDictionary } from 'express-serve-static-core';
import { ParsedQs } from 'qs';

/**
 * Request di Express con i tipi in ordine comodo:
 *   TypedRequest<Body, Query, Params>
 *
 * Esempi:
 *   TypedRequest<CreateItemDto>                  -> req.body tipizzato
 *   TypedRequest<unknown, QueryItemDto>          -> req.query tipizzata
 *   TypedRequest<UpdateItemDto, unknown, IdParams> -> req.body e req.params
 */
export interface TypedRequest<B = any, Q = ParsedQs, P = ParamsDictionary>
    extends Request<P, any, B, Q> {}
